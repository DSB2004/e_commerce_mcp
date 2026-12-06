from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect
from pydantic import ValidationError

from ..constant import WSResponseType
from ..dto import PaymentNotification, QueryRequest
from ..lib import remove_connection
from ..middleware import validate_internal_token
from ..services import SessionDisconnected, process_query, send_payment_alert

chat_router = APIRouter()


@chat_router.post("/payment", dependencies=[Depends(validate_internal_token)])
async def payment_notification(body: PaymentNotification):
    try:
        delivered = await send_payment_alert(body.session_id)
    except SessionDisconnected:
        raise HTTPException(status_code=409, detail="Session disconnected")
    if not delivered:
        raise HTTPException(status_code=409, detail="Session is not connected")
    return {"delivered": True}


@chat_router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket, session: str):
    await websocket.accept()
    try:
        while True:
            try:
                body = QueryRequest.model_validate(await websocket.receive_json())
                await process_query(websocket, session, body)
            except (ValidationError, ValueError):
                await websocket.send_json({"type": WSResponseType.ERROR, "message": "Invalid query"})
    except WebSocketDisconnect:
        print(f"Session disconnected: {session}")
    finally:
         remove_connection(session, websocket)
