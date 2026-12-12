from pydantic import BaseModel


class GuestAuthRequest(BaseModel):
    username: str | None = None
    demo: bool = False


class GoogleAuthRequest(BaseModel):
    id_token: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: int
    username: str
