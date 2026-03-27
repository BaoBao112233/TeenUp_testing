from pydantic import BaseModel, field_validator
import re


class ClassCreate(BaseModel):
    name: str
    subject: str
    day_of_week: int   # 0=Monday … 6=Sunday
    time_slot: str     # "HH:MM-HH:MM"
    teacher_name: str
    max_students: int = 20

    @field_validator("day_of_week")
    @classmethod
    def validate_dow(cls, v: int) -> int:
        if not (0 <= v <= 6):
            raise ValueError("day_of_week must be 0 (Monday) – 6 (Sunday)")
        return v

    @field_validator("time_slot")
    @classmethod
    def validate_time_slot(cls, v: str) -> str:
        pattern = r"^\d{2}:\d{2}-\d{2}:\d{2}$"
        if not re.match(pattern, v):
            raise ValueError("time_slot must be HH:MM-HH:MM, e.g. 08:00-09:30")
        return v


class ClassOut(ClassCreate):
    id: int

    model_config = {"from_attributes": True}
