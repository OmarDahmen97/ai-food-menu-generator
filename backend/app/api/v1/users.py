"""
User management API endpoints.
"""
from fastapi import APIRouter

from app.api.deps import DbSession, CurrentUser
from app.schemas.user import UserResponse, UserUpdate, PasswordChange
from app.services.user_service import UserService

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me", response_model=UserResponse)
async def get_current_user(user: CurrentUser):
    """Get current user profile"""
    return user


@router.put("/me", response_model=UserResponse)
async def update_current_user(data: UserUpdate, user: CurrentUser, db: DbSession):
    """Update current user profile"""
    user_service = UserService(db)
    return await user_service.update_user(user.id, data)


@router.put("/me/password")
async def change_password(data: PasswordChange, user: CurrentUser, db: DbSession):
    """Change current user password"""
    user_service = UserService(db)
    await user_service.change_password(user.id, data)
    return {"message": "Password changed successfully"}
