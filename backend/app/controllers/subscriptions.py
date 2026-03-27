from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.subscription import Subscription
from app.schemas.subscription import SubscriptionCreate, SubscriptionOut

router = APIRouter(prefix="/api/subscriptions", tags=["Subscriptions"])


@router.post("", response_model=SubscriptionOut, status_code=status.HTTP_201_CREATED)
def create_subscription(payload: SubscriptionCreate, db: Session = Depends(get_db)):
    sub = Subscription(**payload.model_dump())
    db.add(sub)
    db.commit()
    db.refresh(sub)
    return SubscriptionOut.from_orm_with_remaining(sub)


@router.get("/{sub_id}", response_model=SubscriptionOut)
def get_subscription(sub_id: int, db: Session = Depends(get_db)):
    sub = db.get(Subscription, sub_id)
    if not sub:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                            detail="Subscription not found")
    return SubscriptionOut.from_orm_with_remaining(sub)


@router.patch("/{sub_id}/use", response_model=SubscriptionOut)
def use_session(sub_id: int, db: Session = Depends(get_db)):
    """Mark 1 session as used (used_sessions += 1)."""
    sub = db.get(Subscription, sub_id)
    if not sub:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                            detail="Subscription not found")
    if sub.used_sessions >= sub.total_sessions:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="All sessions have been used"
        )
    sub.used_sessions += 1
    db.commit()
    db.refresh(sub)
    return SubscriptionOut.from_orm_with_remaining(sub)


@router.get("", response_model=list[SubscriptionOut])
def list_subscriptions(db: Session = Depends(get_db)):
    subs = db.query(Subscription).all()
    return [SubscriptionOut.from_orm_with_remaining(s) for s in subs]
