from fastapi import WebSocketDisconnect

from ..constant import WSResponseType
from ..lib import active_connections, session_lock


class SessionDisconnected(Exception):
    pass


async def send_payment_alert(session_id: str) -> bool:
    async with session_lock(session_id):
        sockets = active_connections(session_id)
        if not sockets:
            return False
        delivered = False
        for socket in sockets:
            try:
                await socket.send_json({"type": WSResponseType.ALERT, "code": "SESSION_ENDED", "session_id": session_id})
                delivered = True
            except (RuntimeError, WebSocketDisconnect):
                continue
        if not delivered:
            raise SessionDisconnected
        return True
