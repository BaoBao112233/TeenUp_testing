from sqlalchemy import Column, Integer, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class ClassRegistration(Base):
    __tablename__ = "class_registrations"

    id = Column(Integer, primary_key=True, index=True)
    class_id = Column(Integer, ForeignKey("classes.id"), nullable=False)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    registered_at = Column(DateTime(timezone=True), server_default=func.now())

    class_ = relationship("Class", back_populates="registrations")
    student = relationship("Student", back_populates="registrations")
