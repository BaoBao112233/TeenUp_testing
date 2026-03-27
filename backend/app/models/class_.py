from sqlalchemy import Column, Integer, String
from sqlalchemy.orm import relationship
from app.database import Base


class Class(Base):
    __tablename__ = "classes"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    subject = Column(String(100), nullable=False)
    # 0 = Monday … 6 = Sunday
    day_of_week = Column(Integer, nullable=False)
    # Format: "HH:MM-HH:MM", e.g. "08:00-09:30"
    time_slot = Column(String(20), nullable=False)
    teacher_name = Column(String(100), nullable=False)
    max_students = Column(Integer, nullable=False, default=20)

    registrations = relationship("ClassRegistration", back_populates="class_")
