from fastapi import FastAPI
from contextlib import asynccontextmanager
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.checkpoint.serde.jsonplus import JsonPlusSerializer
from .lib import build_graph
from .router import chat_router,health_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    serializer = JsonPlusSerializer(allowed_msgpack_modules=None)
    app.state.graph = await build_graph(InMemorySaver(serde=serializer))
    yield


app = FastAPI(lifespan=lifespan)

app.include_router(chat_router, prefix="/chat")
app.include_router(health_router, prefix="/health")
