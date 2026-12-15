from enum import StrEnum


class WSResponseType(StrEnum):
    START = "start"
    QUERY = "query"
    STOP = "stop"
    ALERT = "alert"
    TOKEN = "token"
    STRUCTURED_CONTENT = "structured_content"
    ERROR = "error"
