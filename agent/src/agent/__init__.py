import os
import uvicorn

from dotenv import load_dotenv

load_dotenv()

PORT = int(os.getenv("PORT", "8000"))
HOST = os.getenv("HOST", "127.0.0.1")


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