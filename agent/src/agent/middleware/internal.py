import hmac

from fastapi import Header, HTTPException

from ..config import AGENT_INTERNAL_TOKEN


def validate_internal_token(x_internal_token: str = Header(default="")) -> None:
    if not AGENT_INTERNAL_TOKEN:
        raise HTTPException(status_code=503, detail="Internal authentication is not configured")
    if not hmac.compare_digest(AGENT_INTERNAL_TOKEN.encode(), x_internal_token.encode()):
        raise HTTPException(status_code=401, detail="Invalid internal token")
