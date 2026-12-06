from pydantic import BaseModel, Field


class QueryRequest(BaseModel):
    query: str | None = None
    session_token: str = Field(min_length=1, max_length=8192)


class PaymentNotification(BaseModel):
    session_id: str = Field(min_length=1, max_length=255)
    order_id: str = Field(min_length=1, max_length=255)
    payment_id: str = Field(min_length=1, max_length=255)
