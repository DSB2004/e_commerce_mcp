import asyncio

from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver

from .config import DATABASE_URL


def main() -> None:
    if not DATABASE_URL:
        raise RuntimeError("DATABASE_URL is not configured")

    async def setup() -> None:
        async with AsyncPostgresSaver.from_conn_string(DATABASE_URL) as checkpointer:
            await checkpointer.setup()

    asyncio.run(setup())
