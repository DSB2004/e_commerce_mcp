from urllib.parse import quote

import httpx

from ..config import SERVER_INTERNAL_TOKEN, SERVER_REST_URL


def session_endpoint(session_id: str) -> str:
    if not SERVER_REST_URL or not SERVER_INTERNAL_TOKEN:
        raise RuntimeError("Server session service is not configured")
    return f"{SERVER_REST_URL.rstrip('/')}/webhook/v1/session/{quote(session_id, safe='')}"


async def save_session_message(
    session_id: str, message: str, response_text: str, structured_content: list[dict]
) -> None:
    async with httpx.AsyncClient(timeout=10) as client:
        response = await client.post(
            session_endpoint(session_id),
            headers={"X-Internal-Token": SERVER_INTERNAL_TOKEN},
            json={"message": message, "response": response_text, "structured_content": structured_content},
        )
        response.raise_for_status()


async def get_session_messages(session_id: str) -> list[tuple[str, str]]:
    async with httpx.AsyncClient(timeout=10) as client:
        response = await client.get(session_endpoint(session_id), headers={"X-Internal-Token": SERVER_INTERNAL_TOKEN})
        response.raise_for_status()
        return [
            (role, item[key])
            for item in response.json()["messages"]
            for role, key in (("user", "message"), ("assistant", "response"))
            if item[key]
        ]
