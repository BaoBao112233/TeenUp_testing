from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.parent import Parent
from app.schemas.parent import ParentCreate, ParentOut

router = APIRouter(prefix="/api/parents", tags=["Parents"])


@router.post("", response_model=ParentOut, status_code=status.HTTP_201_CREATED)
def create_parent(payload: ParentCreate, db: Session = Depends(get_db)):
    existing = db.query(Parent).filter(Parent.email == payload.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    parent = Parent(**payload.model_dump())
    db.add(parent)
    db.commit()
    db.refresh(parent)
    return parent


@router.get("/{parent_id}", response_model=ParentOut)
def get_parent(parent_id: int, db: Session = Depends(get_db)):
    parent = db.get(Parent, parent_id)
    if not parent:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                            detail="Parent not found")
    return parent


@router.get("", response_model=list[ParentOut])
def list_parents(db: Session = Depends(get_db)):
    return db.query(Parent).all()
