from joserfc import jwt
from joserfc.jwk import OctKey
from ..config import JWT_ISSUER, JWT_SECRET, JWT_SESSION_AUDIENCE


def verify_session_token(token: str, session_id: str) -> float:
    secret = JWT_SECRET
    if len(secret.encode()) < 32:
        raise ValueError("JWT_SECRET must contain at least 32 bytes")

    decoded = jwt.decode(token, OctKey.import_key(secret.encode()), algorithms=["HS256"])
    jwt.JWTClaimsRegistry(
        iss={"essential": True, "value": JWT_ISSUER},
        aud={"essential": True, "value": JWT_SESSION_AUDIENCE},
        exp={"essential": True},
        iat={"essential": True},
        type={"essential": True, "value": "session"},
        email={"essential": True},
        session_id={"essential": True, "value": session_id},
    ).validate(decoded.claims)
    if not isinstance(decoded.claims["email"], str) or not decoded.claims["email"]:
        raise ValueError("Invalid session token")
    if not isinstance(decoded.claims["session_id"], str) or decoded.claims["session_id"] != session_id:
        raise ValueError("Invalid session token")
    if decoded.claims["type"] != "session":
        raise ValueError("Invalid session token")
    return decoded.claims["exp"]
