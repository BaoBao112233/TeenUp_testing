from datetime import date
from pydantic import BaseModel


class SubscriptionCreate(BaseModel):
    student_id: int
    package_name: str
    start_date: date
    end_date: date
    total_sessions: int
    used_sessions: int = 0


class SubscriptionUse(BaseModel):
    pass  # No body needed; just PATCH the endpoint


class SubscriptionOut(BaseModel):
    id: int
    student_id: int
    package_name: str
    start_date: date
    end_date: date
    total_sessions: int
    used_sessions: int
    remaining_sessions: int = 0

    model_config = {"from_attributes": True}

    @classmethod
    def from_orm_with_remaining(cls, obj):
        data = {
            "id": obj.id,
            "student_id": obj.student_id,
            "package_name": obj.package_name,
            "start_date": obj.start_date,
            "end_date": obj.end_date,
            "total_sessions": obj.total_sessions,
            "used_sessions": obj.used_sessions,
            "remaining_sessions": obj.total_sessions - obj.used_sessions,
        }
        return cls(**data)
