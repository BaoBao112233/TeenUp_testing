from .parents import router as parents_router
from .students import router as students_router
from .classes import router as classes_router
from .registrations import router as registrations_router
from .subscriptions import router as subscriptions_router

__all__ = [
    "parents_router",
    "students_router",
    "classes_router",
    "registrations_router",
    "subscriptions_router",
]
