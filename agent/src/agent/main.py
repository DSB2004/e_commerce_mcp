from fastapi import FastAPI
from contextlib import asynccontextmanager
from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver
from langgraph.checkpoint.serde.jsonplus import JsonPlusSerializer
from .config import DATABASE_URL
from .lib import build_graph
from .router import chat_router,health_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    if not DATABASE_URL:
        raise RuntimeError("DATABASE_URL is not configured")
    serializer = JsonPlusSerializer(allowed_msgpack_modules=None)
    async with AsyncPostgresSaver.from_conn_string(DATABASE_URL, serde=serializer) as checkpointer:
        app.state.graph = await build_graph(checkpointer)
        yield


app = FastAPI(lifespan=lifespan)

app.include_router(chat_router, prefix="/chat")
app.include_router(health_router, prefix="/health")
