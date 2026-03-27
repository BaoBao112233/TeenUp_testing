from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.registration import RegistrationCreate, RegistrationOut
from app.models.registration import ClassRegistration
from app.services.registration_service import validate_registration, cancel_registration

router = APIRouter(tags=["ClassRegistrations"])


@router.post(
    "/api/classes/{class_id}/register",
    response_model=RegistrationOut,
    status_code=status.HTTP_201_CREATED
)
def register_student(
    class_id: int,
    payload: RegistrationCreate,
    db: Session = Depends(get_db),
):
    """
    Register a student into a class.
    Validates:
      - Class not full
      - Student has active subscription (sessions available, not expired)
      - No time-slot overlap on the same day_of_week
    Automatically deducts 1 session from the student's active subscription.
    """
    validate_registration(db, class_id, payload.student_id)

    reg = ClassRegistration(class_id=class_id, student_id=payload.student_id)
    db.add(reg)
    db.commit()
    db.refresh(reg)
    return reg


@router.delete("/api/registrations/{registration_id}")
def cancel_registration_endpoint(
    registration_id: int,
    db: Session = Depends(get_db),
):
    """
    Cancel a class registration.
    - If cancelled > 24 h before the class: refunds 1 session.
    - If cancelled ≤ 24 h before the class: no refund.
    """
    return cancel_registration(db, registration_id)


@router.get(
    "/api/students/{student_id}/registrations",
    response_model=list[RegistrationOut],
    tags=["Students"]
)
def get_student_registrations(
    student_id: int,
    db: Session = Depends(get_db),
):
    return (
        db.query(ClassRegistration)
        .filter(ClassRegistration.student_id == student_id)
        .all()
    )
