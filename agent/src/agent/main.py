from fastapi import FastAPI
from contextlib import asynccontextmanager
from langgraph.checkpoint.memory import InMemorySaver
from .lib import build_graph
from .router import chat_router,health_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    checkpointer = InMemorySaver()
    app.state.graph = await build_graph(checkpointer)
    yield


app = FastAPI(lifespan=lifespan)

app.include_router(chat_router, prefix="/chat")
app.include_router(health_router, prefix="/health")