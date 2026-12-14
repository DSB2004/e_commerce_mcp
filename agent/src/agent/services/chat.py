import logging

from fastapi import WebSocket
from joserfc.errors import ExpiredTokenError, JoseError
from langchain_core.messages import AIMessageChunk, ToolMessage

from ..constant import WSResponseType
from ..dto import QueryRequest
from ..lib import active_connections, broadcast, register_connection, remove_connection, session_lock
from .session_token import verify_session_token
from .session_messages import save_session_message

logger = logging.getLogger(__name__)


async def process_query(websocket: WebSocket, session: str, body: QueryRequest) -> None:
    if body.query is not None and not body.query.strip():
        raise ValueError("Empty query")

    async with session_lock(session):
        try:
            expiry = verify_session_token(body.session_token, session)
        except ExpiredTokenError:
            remove_connection(session, websocket)
            await websocket.send_json({"type": WSResponseType.ERROR, "code": "SESSION_TOKEN_EXPIRED", "message": "Session token expired"})
            return
        except (JoseError, ValueError):
            remove_connection(session, websocket)
            await websocket.send_json({"type": WSResponseType.ERROR, "code": "INVALID_SESSION_TOKEN", "message": "Invalid session token"})
            return

        register_connection(session, websocket, expiry)
        if body.query is None:
            await websocket.send_json({"type": WSResponseType.ALERT, "code": "SESSION_AUTHENTICATED"})
            return

        sockets = active_connections(session)
        await broadcast(session, sockets, {"type": WSResponseType.START})
        await broadcast(session, sockets, {"type": WSResponseType.QUERY, "content": body.query})
        graph = websocket.app.state.graph
        config = {"configurable": {"thread_id": session}}
        response = []
        last_reply_step = None
        sent_products = False
        try:
            async for chunk, metadata in graph.astream(
                {"messages": [("user", body.query)]},
                config=config,
                stream_mode="messages",
            ):
                if (
                    metadata.get("langgraph_node") == "llm"
                    and isinstance(chunk, AIMessageChunk)
                    and chunk.text
                ):
                    step = metadata.get("langgraph_step")
                    text = chunk.text
                    if response and step != last_reply_step:
                        text = "\n\n" + text
                    last_reply_step = step
                    response.append(text)
                    await broadcast(session, sockets, {"type": WSResponseType.TOKEN, "content": text})
                elif (
                    metadata.get("langgraph_node") == "tools"
                    and isinstance(chunk, ToolMessage)
                    and chunk.status == "success"
                    and isinstance(chunk.artifact, dict)
                ):
                    payload = chunk.artifact.get("structured_content")
                    if isinstance(payload, dict) and payload.get("type") in (
                        WSResponseType.PRODUCT,
                        WSResponseType.PRODUCT_LIST,
                    ):
                        await broadcast(session, sockets, payload)
                        sent_products = True
            if response or not sent_products:
                await save_session_message(session, body.query, "".join(response))
        except Exception:
            logger.exception("Failed to process or save session exchange")
            await broadcast(session, sockets, {"type": WSResponseType.ERROR, "message": "Query processing failed"})
            return
        await broadcast(session, sockets, {"type": WSResponseType.STOP})
