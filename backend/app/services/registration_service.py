"""
Business logic for ClassRegistration operations.
Rules enforced:
  1. Class must not be full (current registrations < max_students).
  2. Student must have an active subscription:
       - end_date >= today
       - used_sessions < total_sessions
  3. Student must not already have a class with an overlapping time_slot
     on the same day_of_week.
Cancellation rules:
  - Cancel > 24h before next class occurrence → refund 1 session.
  - Cancel ≤ 24h before next class occurrence → no refund.
"""
from __future__ import annotations

import re
from datetime import date, datetime, timedelta, time
from typing import Tuple

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.class_ import Class
from app.models.registration import ClassRegistration
from app.models.subscription import Subscription


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _parse_time_slot(slot: str) -> Tuple[time, time]:
    """Parse 'HH:MM-HH:MM' → (start_time, end_time)."""
    match = re.match(r"^(\d{2}:\d{2})-(\d{2}:\d{2})$", slot)
    if not match:
        raise ValueError(f"Invalid time_slot: {slot}")
    start = time.fromisoformat(match.group(1))
    end = time.fromisoformat(match.group(2))
    return start, end


def _slots_overlap(slot_a: str, slot_b: str) -> bool:
    """Return True if two time_slot strings overlap."""
    a_start, a_end = _parse_time_slot(slot_a)
    b_start, b_end = _parse_time_slot(slot_b)
    return a_start < b_end and b_start < a_end


def _next_class_datetime(day_of_week: int, time_slot: str) -> datetime:
    """
    Compute the next real-world datetime for a class that runs on
    `day_of_week` (0=Mon … 6=Sun) starting at the first HH:MM of `time_slot`.
    """
    start_time, _ = _parse_time_slot(time_slot)
    now = datetime.now()
    today = now.date()
    days_ahead = (day_of_week - today.weekday()) % 7

    # If the class is today but already past start time, push to next week
    candidate = datetime.combine(today + timedelta(days=days_ahead), start_time)
    if candidate <= now:
        candidate += timedelta(weeks=1)
    return candidate


# ---------------------------------------------------------------------------
# Validation
# ---------------------------------------------------------------------------

def validate_registration(db: Session, class_id: int, student_id: int) -> None:
    """Raise HTTPException if any business rule is violated."""

    # --- 1. Class exists ---
    cls = db.get(Class, class_id)
    if not cls:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                            detail="Class not found")

    # --- 2. Capacity check ---
    current_count = (
        db.query(ClassRegistration)
        .filter(ClassRegistration.class_id == class_id)
        .count()
    )
    if current_count >= cls.max_students:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Class is full (max_students reached)"
        )

    # --- 3. Active subscription check ---
    today = date.today()
    active_sub = (
        db.query(Subscription)
        .filter(
            Subscription.student_id == student_id,
            Subscription.end_date >= today,
            Subscription.used_sessions < Subscription.total_sessions,
        )
        .first()
    )
    if not active_sub:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Student has no active subscription "
                "(expired or all sessions used)"
            )
        )

    # --- 4. Time-slot overlap check ---
    existing_regs = (
        db.query(ClassRegistration)
        .filter(ClassRegistration.student_id == student_id)
        .all()
    )
    for reg in existing_regs:
        existing_class = db.get(Class, reg.class_id)
        if (
            existing_class
            and existing_class.day_of_week == cls.day_of_week
            and _slots_overlap(existing_class.time_slot, cls.time_slot)
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    f"Schedule conflict: student already has class "
                    f"'{existing_class.name}' at {existing_class.time_slot} "
                    f"on the same day"
                )
            )

    # --- 5. Deduct 1 session from subscription ---
    active_sub.used_sessions += 1
    db.add(active_sub)


# ---------------------------------------------------------------------------
# Cancellation
# ---------------------------------------------------------------------------

def cancel_registration(db: Session, registration_id: int) -> dict:
    """
    Delete a registration.
    Return whether a session was refunded.
    """
    reg = db.get(ClassRegistration, registration_id)
    if not reg:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                            detail="Registration not found")

    cls = db.get(Class, reg.class_id)
    if not cls:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                            detail="Associated class not found")

    next_class_dt = _next_class_datetime(cls.day_of_week, cls.time_slot)
    hours_until = (next_class_dt - datetime.now()).total_seconds() / 3600

    refunded = False
    if hours_until > 24:
        # Find the active subscription to refund
        today = date.today()
        sub = (
            db.query(Subscription)
            .filter(
                Subscription.student_id == reg.student_id,
                Subscription.end_date >= today,
                Subscription.used_sessions > 0,
            )
            .order_by(Subscription.end_date)
            .first()
        )
        if sub:
            sub.used_sessions -= 1
            db.add(sub)
            refunded = True

    db.delete(reg)
    db.commit()
    return {
        "detail": "Registration cancelled",
        "session_refunded": refunded,
        "hours_until_class": round(hours_until, 2),
    }
