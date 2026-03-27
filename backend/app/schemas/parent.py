from pydantic import BaseModel, EmailStr


class ParentCreate(BaseModel):
    name: str
    phone: str
    email: EmailStr


class ParentOut(ParentCreate):
    id: int

    model_config = {"from_attributes": True}
