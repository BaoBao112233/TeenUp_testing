from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class RegistrationCreate(BaseModel):
    student_id: int


class RegistrationOut(BaseModel):
    id: int
    class_id: int
    student_id: int
    registered_at: Optional[datetime] = None

    model_config = {"from_attributes": True}
