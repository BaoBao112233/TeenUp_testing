from datetime import date
from pydantic import BaseModel
from app.schemas.parent import ParentOut


class StudentCreate(BaseModel):
    name: str
    dob: date
    gender: str
    current_grade: str
    parent_id: int


class StudentOut(BaseModel):
    id: int
    name: str
    dob: date
    gender: str
    current_grade: str
    parent_id: int
    parent: ParentOut

    model_config = {"from_attributes": True}
