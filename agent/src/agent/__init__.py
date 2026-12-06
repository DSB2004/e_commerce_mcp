import uvicorn

from .config import HOST, PORT


def dev():
    uvicorn.run(
        "agent.main:app",
        host=HOST,
        port=PORT,
        reload=True,
        reload_dirs=["src"],
    )


def start():
    uvicorn.run(
        "agent.main:app",
        host=HOST,
        port=PORT,
        reload=False,
    )
