from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from pydantic import BaseModel, ValidationError
from langchain_core.messages import AIMessageChunk

chat_router = APIRouter()

class QueryRequest(BaseModel):
    query: str


@chat_router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket, session: str):
    await websocket.accept()

    graph = websocket.app.state.graph

    config = {
        "configurable": {
            "thread_id": session
        }
    }

    try:
        while True:
            data = await websocket.receive_json()

            try:
                body = QueryRequest.model_validate(data)

                await websocket.send_json({
                    "type": "start"
                })

                async for chunk,_ in graph.astream(
                    {
                        "messages": [
                            ("user", body.query)
                        ]
                    },
                    config=config,
                    stream_mode="messages"
                ):
                    if isinstance(chunk, AIMessageChunk) and chunk.text:
                        await websocket.send_json({
                            "type": "token",
                            "content": chunk.text
                        })

                await websocket.send_json({
                    "type": "end"
                })

            except ValidationError:
                await websocket.send_json({
                    "type": "error",
                    "message": "Invalid query"
                })

    except WebSocketDisconnect:
        print(f"Session disconnected: {session}")