import asyncio
import time
from weakref import WeakValueDictionary

from fastapi import WebSocket, WebSocketDisconnect

connections: dict[str, dict[WebSocket, float]] = {}
locks: WeakValueDictionary[str, asyncio.Lock] = WeakValueDictionary()


def session_lock(session: str) -> asyncio.Lock:
    lock = locks.get(session)
    if lock is None:
        lock = asyncio.Lock()
        locks[session] = lock
    return lock


def register_connection(session: str, socket: WebSocket, expiry: float) -> None:
    connections.setdefault(session, {})[socket] = expiry


def remove_connection(session: str, socket: WebSocket) -> None:
    sockets = connections.get(session)
    if sockets is not None:
        sockets.pop(socket, None)
        if not sockets:
            del connections[session]


def active_connections(session: str) -> list[WebSocket]:
    return [socket for socket, expiry in connections.get(session, {}).items() if expiry > time.time()]


async def broadcast(session: str, sockets: list[WebSocket], event: dict) -> None:
    for socket in sockets[:]:
        try:
            await socket.send_json(event)
        except (RuntimeError, WebSocketDisconnect, OSError):
            sockets.remove(socket)
            remove_connection(session, socket)
