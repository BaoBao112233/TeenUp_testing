from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import engine
from app.models import (  # noqa: F401 – imported to register metadata
    Parent, Student, Class, ClassRegistration, Subscription
)
from app.database import Base
from app.controllers import (
    parents_router,
    students_router,
    classes_router,
    registrations_router,
    subscriptions_router,
)

# Create all tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="TeenUp Mini LMS",
    version="1.0.0",
    description="Student–Parent management, class scheduling & subscription tracking",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(parents_router)
app.include_router(students_router)
app.include_router(classes_router)
app.include_router(registrations_router)
app.include_router(subscriptions_router)


@app.get("/health")
def health_check():
    return {"status": "ok"}
