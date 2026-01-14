from datetime import datetime, timedelta
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload

from app.models import User, Session
from app.schemas.auth import UserRegister, UserLogin, TokenResponse, SessionInfo
from app.core.security import (
    hash_password, verify_password, generate_session_jti,
    create_access_token, create_refresh_token, decode_token, verify_token_type
)
from app.core.exceptions import UnauthorizedException, ConflictException, BadRequestException
from app.config import settings


class AuthService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def register(self, data: UserRegister) -> User:
        """Register a new user"""
        # Check if username exists
        existing_user = await self.db.execute(
            select(User).where(User.username == data.username)
        )
        if existing_user.scalar_one_or_none():
            raise ConflictException("Username already exists")

        # Check if email exists
        existing_email = await self.db.execute(
            select(User).where(User.email == data.email)
        )
        if existing_email.scalar_one_or_none():
            raise ConflictException("Email already exists")

        # Create user
        user = User(
            username=data.username,
            email=data.email,
            hashed_password=hash_password(data.password)
        )
        self.db.add(user)
        await self.db.flush()
        await self.db.refresh(user)
        return user

    async def login(
        self,
        data: UserLogin,
        device_info: Optional[str] = None,
        ip_address: Optional[str] = None
    ) -> TokenResponse:
        """Authenticate user and create session"""
        # Find user
        result = await self.db.execute(
            select(User).where(User.username == data.username)
        )
        user = result.scalar_one_or_none()

        if not user or not verify_password(data.password, user.hashed_password):
            raise UnauthorizedException("Invalid username or password")

        if not user.is_active:
            raise UnauthorizedException("Account is disabled")

        # Check session count and remove oldest if needed
        await self._manage_sessions(user.id)

        # Create new session
        jti = generate_session_jti()
        expires_at = datetime.utcnow() + timedelta(days=settings.refresh_token_expire_days)

        session = Session(
            user_id=user.id,
            token_jti=jti,
            device_info=device_info,
            ip_address=ip_address,
            expires_at=expires_at
        )
        self.db.add(session)
        await self.db.flush()

        # Generate tokens
        access_token = create_access_token(user.id, user.username, jti)
        refresh_token = create_refresh_token(user.id, jti)

        return TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token,
            expires_in=settings.access_token_expire_minutes * 60
        )

    async def _manage_sessions(self, user_id: str):
        """Ensure user doesn't exceed max sessions by removing oldest"""
        result = await self.db.execute(
            select(Session)
            .where(Session.user_id == user_id, Session.is_active == True)
            .order_by(Session.created_at.asc())
        )
        sessions = result.scalars().all()

        # If at or exceeding limit, deactivate oldest sessions
        while len(sessions) >= settings.max_sessions_per_user:
            oldest = sessions.pop(0)
            oldest.is_active = False

    async def logout(self, jti: str) -> bool:
        """Logout current session"""
        result = await self.db.execute(
            select(Session).where(Session.token_jti == jti)
        )
        session = result.scalar_one_or_none()

        if session:
            session.is_active = False
            return True
        return False

    async def logout_all(self, user_id: str) -> int:
        """Logout all sessions for a user"""
        result = await self.db.execute(
            select(Session).where(Session.user_id == user_id, Session.is_active == True)
        )
        sessions = result.scalars().all()
        count = 0
        for session in sessions:
            session.is_active = False
            count += 1
        return count

    async def refresh_token(self, refresh_token: str) -> TokenResponse:
        """Refresh access token"""
        payload = decode_token(refresh_token)

        if not verify_token_type(payload, "refresh"):
            raise UnauthorizedException("Invalid token type")

        jti = payload.get("jti")
        user_id = payload.get("sub")  # UUID string

        # Verify session is still active
        result = await self.db.execute(
            select(Session).where(
                Session.token_jti == jti,
                Session.is_active == True
            )
        )
        session = result.scalar_one_or_none()

        if not session:
            raise UnauthorizedException("Session expired or revoked")

        # Get user
        user_result = await self.db.execute(
            select(User).where(User.id == user_id)
        )
        user = user_result.scalar_one_or_none()

        if not user or not user.is_active:
            raise UnauthorizedException("User not found or disabled")

        # Update last activity
        session.last_activity = datetime.utcnow()

        # Generate new access token (same jti)
        access_token = create_access_token(user.id, user.username, jti)

        return TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token,
            expires_in=settings.access_token_expire_minutes * 60
        )

    async def validate_session(self, jti: str) -> Optional[Session]:
        """Validate that a session is active"""
        result = await self.db.execute(
            select(Session)
            .options(selectinload(Session.user))
            .where(
                Session.token_jti == jti,
                Session.is_active == True,
                Session.expires_at > datetime.utcnow()
            )
        )
        session = result.scalar_one_or_none()

        if session:
            # Update last activity
            session.last_activity = datetime.utcnow()

        return session

    async def get_user_sessions(self, user_id: str, current_jti: str) -> list[SessionInfo]:
        """Get all active sessions for a user"""
        result = await self.db.execute(
            select(Session)
            .where(Session.user_id == user_id, Session.is_active == True)
            .order_by(Session.created_at.desc())
        )
        sessions = result.scalars().all()

        return [
            SessionInfo(
                id=s.id,
                device_info=s.device_info,
                ip_address=s.ip_address,
                created_at=s.created_at,
                last_activity=s.last_activity,
                is_current=(s.token_jti == current_jti)
            )
            for s in sessions
        ]

    async def revoke_session(self, session_id: str, user_id: str) -> bool:
        """Revoke a specific session"""
        result = await self.db.execute(
            select(Session).where(
                Session.id == session_id,
                Session.user_id == user_id
            )
        )
        session = result.scalar_one_or_none()

        if session:
            session.is_active = False
            return True
        return False
