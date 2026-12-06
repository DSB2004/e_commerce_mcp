from enum import StrEnum


class WSResponseType(StrEnum):
    START = "start"
    QUERY = "query"
    STOP = "stop"
    ALERT = "alert"
    TOKEN = "token"
    ERROR = "error"
