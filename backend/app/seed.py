"""
Seed script: inserts sample data into the database.
Run with: python -m app.seed
"""
from datetime import date, timedelta

from app.database import SessionLocal, engine
from app.database import Base
from app.models import Parent, Student, Class, ClassRegistration, Subscription  # noqa

# Re-create all tables (safe in dev; remove in production)
Base.metadata.create_all(bind=engine)


def seed():
    db = SessionLocal()
    try:
        if db.query(Parent).count() > 0:
            print("Database already seeded – skipping.")
            return

        # ── Parents ─────────────────────────────────────────────────────────
        p1 = Parent(name="Nguyễn Văn An", phone="0901234567",
                    email="an.nguyen@example.com")
        p2 = Parent(name="Trần Thị Bình", phone="0912345678",
                    email="binh.tran@example.com")
        db.add_all([p1, p2])
        db.flush()

        # ── Students ────────────────────────────────────────────────────────
        s1 = Student(name="Nguyễn Minh Khoa", dob=date(2012, 3, 15),
                     gender="male", current_grade="6", parent_id=p1.id)
        s2 = Student(name="Nguyễn Thu Hà", dob=date(2014, 7, 22),
                     gender="female", current_grade="4", parent_id=p1.id)
        s3 = Student(name="Trần Quốc Bảo", dob=date(2011, 11, 5),
                     gender="male", current_grade="7", parent_id=p2.id)
        db.add_all([s1, s2, s3])
        db.flush()

        # ── Classes ─────────────────────────────────────────────────────────
        # day_of_week: 0=Mon, 1=Tue, 2=Wed, 3=Thu, 4=Fri, 5=Sat, 6=Sun
        c1 = Class(name="Toán nâng cao A", subject="Mathematics",
                   day_of_week=0, time_slot="08:00-09:30",
                   teacher_name="Phạm Văn Dũng", max_students=15)
        c2 = Class(name="Tiếng Anh giao tiếp", subject="English",
                   day_of_week=2, time_slot="14:00-15:30",
                   teacher_name="Lê Thị Mai", max_students=12)
        c3 = Class(name="Lập trình Python", subject="Computer Science",
                   day_of_week=5, time_slot="09:00-11:00",
                   teacher_name="Hoàng Minh Tuấn", max_students=10)
        db.add_all([c1, c2, c3])
        db.flush()

        # ── Subscriptions ───────────────────────────────────────────────────
        today = date.today()
        sub1 = Subscription(student_id=s1.id, package_name="Gói 20 buổi",
                            start_date=today, end_date=today + timedelta(days=180),
                            total_sessions=20, used_sessions=0)
        sub2 = Subscription(student_id=s2.id, package_name="Gói 10 buổi",
                            start_date=today, end_date=today + timedelta(days=90),
                            total_sessions=10, used_sessions=2)
        sub3 = Subscription(student_id=s3.id, package_name="Gói 20 buổi",
                            start_date=today, end_date=today + timedelta(days=180),
                            total_sessions=20, used_sessions=5)
        db.add_all([sub1, sub2, sub3])
        db.flush()

        # ── Sample registrations ────────────────────────────────────────────
        # s1 → c1 (Math on Monday 08:00)
        sub1.used_sessions += 1
        db.add(ClassRegistration(class_id=c1.id, student_id=s1.id))
        # s3 → c2 (English on Wednesday 14:00)
        sub3.used_sessions += 1
        db.add(ClassRegistration(class_id=c2.id, student_id=s3.id))

        db.commit()
        print("Seed completed successfully.")
    except Exception as exc:
        db.rollback()
        raise exc
    finally:
        db.close()


if __name__ == "__main__":
    seed()
