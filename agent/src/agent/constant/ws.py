from enum import StrEnum


class WSResponseType(StrEnum):
    START = "start"
    QUERY = "query"
    STOP = "stop"
    ALERT = "alert"
    TOKEN = "token"
    PRODUCT = "product"
    PRODUCT_LIST = "product_list"
    ERROR = "error"
