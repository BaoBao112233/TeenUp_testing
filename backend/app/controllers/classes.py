from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.class_ import Class
from app.schemas.class_ import ClassCreate, ClassOut

router = APIRouter(prefix="/api/classes", tags=["Classes"])

DAY_NAMES = {
    "monday": 0, "tuesday": 1, "wednesday": 2,
    "thursday": 3, "friday": 4, "saturday": 5, "sunday": 6,
}


@router.post("", response_model=ClassOut, status_code=status.HTTP_201_CREATED)
def create_class(payload: ClassCreate, db: Session = Depends(get_db)):
    cls = Class(**payload.model_dump())
    db.add(cls)
    db.commit()
    db.refresh(cls)
    return cls


@router.get("", response_model=list[ClassOut])
def list_classes(
    day: Optional[str] = Query(
        None,
        description="Filter by weekday name (monday … sunday) or int 0–6"
    ),
    db: Session = Depends(get_db),
):
    query = db.query(Class)
    if day is not None:
        if day.lower() in DAY_NAMES:
            dow = DAY_NAMES[day.lower()]
        elif day.isdigit() and 0 <= int(day) <= 6:
            dow = int(day)
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid day value. Use weekday name or 0–6."
            )
        query = query.filter(Class.day_of_week == dow)
    return query.all()


@router.get("/{class_id}", response_model=ClassOut)
def get_class(class_id: int, db: Session = Depends(get_db)):
    cls = db.get(Class, class_id)
    if not cls:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                            detail="Class not found")
    return cls
