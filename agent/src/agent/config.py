import os

from dotenv import load_dotenv

load_dotenv()

HOST = os.getenv("HOST", "127.0.0.1")
PORT = int(os.getenv("PORT", "8000"))
SERVER_MCP_URL = os.getenv("SERVER_MCP_URL", "")
DATABASE_URL = os.getenv("DATABASE_URL", "")
LLM_MODEL = os.getenv("LLM_MODEL")
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
AGENT_INTERNAL_TOKEN = os.getenv("INTERNAL_TOKEN")
SERVER_REST_URL = os.getenv("SERVER_REST_URL", "")
SERVER_INTERNAL_TOKEN = os.getenv("SERVER_INTERNAL_TOKEN", "")
JWT_SECRET = os.getenv("JWT_SECRET", "")
JWT_ISSUER = os.getenv("JWT_ISSUER", "e-commerce-mcp")
JWT_SESSION_AUDIENCE = os.getenv("JWT_SESSION_AUDIENCE", "e-commerce-session")
