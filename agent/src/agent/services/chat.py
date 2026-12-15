import logging

from fastapi import WebSocket
import httpx
from joserfc.errors import ExpiredTokenError, JoseError
from langchain_core.messages import AIMessageChunk, ToolMessage

from ..constant import WSResponseType
from ..dto import QueryRequest
from ..lib import active_connections, broadcast, register_connection, remove_connection, session_lock
from .session_token import verify_session_token
from .session_messages import get_session_messages, save_session_message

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

        try:
            saved_history = await get_session_messages(session)
        except httpx.HTTPStatusError as error:
            if error.response.status_code != 404:
                raise
            remove_connection(session, websocket)
            await websocket.send_json({"type": WSResponseType.ALERT, "code": "SESSION_ENDED", "session_id": session})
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
            checkpoint = await graph.aget_state(config)
            history = [] if checkpoint.values else saved_history
            async for chunk, metadata in graph.astream(
                {"messages": [*history, ("user", body.query)]},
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
                    if not isinstance(payload, dict):
                        continue
                    if chunk.name == "create-checkout":
                        payment = payload.get("payment")
                        if isinstance(payment, dict):
                            await broadcast(session, sockets, {
                                "type": WSResponseType.ALERT,
                                "code": "PAYMENT_PENDING",
                                "session_id": session,
                                "payment": payment,
                            })
                    if payload.get("type") in (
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
