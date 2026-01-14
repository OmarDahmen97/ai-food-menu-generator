"""
Main API v1 router - aggregates all endpoint routers.
"""
from fastapi import APIRouter

from app.api.v1.auth import router as auth_router
from app.api.v1.users import router as users_router
from app.api.v1.menus import router as menus_router
from app.api.v1.generation import router as generation_router
from app.api.v1.images import router as images_router
from app.api.v1.constants import router as constants_router

api_router = APIRouter()

# Include all routers
api_router.include_router(auth_router)
api_router.include_router(users_router)
api_router.include_router(menus_router)
api_router.include_router(generation_router)
api_router.include_router(images_router)
api_router.include_router(constants_router)
