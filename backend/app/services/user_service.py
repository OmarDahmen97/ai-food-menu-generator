from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models import User
from app.schemas.user import UserUpdate, PasswordChange
from app.core.security import hash_password, verify_password
from app.core.exceptions import NotFoundException, BadRequestException, ConflictException


class UserService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_user(self, user_id: str) -> Optional[User]:
        """Get user by ID"""
        result = await self.db.execute(
            select(User).where(User.id == user_id)
        )
        return result.scalar_one_or_none()

    async def get_user_by_username(self, username: str) -> Optional[User]:
        """Get user by username"""
        result = await self.db.execute(
            select(User).where(User.username == username)
        )
        return result.scalar_one_or_none()

    async def update_user(self, user_id: str, data: UserUpdate) -> User:
        """Update user profile"""
        user = await self.get_user(user_id)
        if not user:
            raise NotFoundException("User not found")

        if data.email:
            # Check if email is already used by another user
            existing = await self.db.execute(
                select(User).where(User.email == data.email, User.id != user_id)
            )
            if existing.scalar_one_or_none():
                raise ConflictException("Email already in use")
            user.email = data.email

        await self.db.flush()
        await self.db.refresh(user)
        return user

    async def change_password(self, user_id: str, data: PasswordChange) -> bool:
        """Change user password"""
        user = await self.get_user(user_id)
        if not user:
            raise NotFoundException("User not found")

        if not verify_password(data.current_password, user.hashed_password):
            raise BadRequestException("Current password is incorrect")

        user.hashed_password = hash_password(data.new_password)
        await self.db.flush()
        return True
