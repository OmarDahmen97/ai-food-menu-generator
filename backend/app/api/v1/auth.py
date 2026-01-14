"""
Authentication API endpoints.
"""
from fastapi import APIRouter, Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import DbSession, CurrentUserWithJti, get_client_info
from app.schemas.auth import (
    UserRegister, UserLogin, TokenResponse, TokenRefresh,
    SessionInfo, SessionListResponse
)
from app.schemas.user import UserResponse
from app.services.auth_service import AuthService

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=UserResponse, status_code=201)
async def register(data: UserRegister, db: DbSession):
    """Register a new user"""
    auth_service = AuthService(db)
    user = await auth_service.register(data)
    return user


@router.post("/login", response_model=TokenResponse)
async def login(data: UserLogin, request: Request, db: DbSession):
    """Login and get access token"""
    ip, user_agent = get_client_info(request)
    auth_service = AuthService(db)
    return await auth_service.login(data, device_info=user_agent, ip_address=ip)


@router.post("/logout")
async def logout(user_jti: CurrentUserWithJti, db: DbSession):
    """Logout current session"""
    user, jti = user_jti
    auth_service = AuthService(db)
    await auth_service.logout(jti)
    return {"message": "Logged out successfully"}


@router.post("/logout-all")
async def logout_all(user_jti: CurrentUserWithJti, db: DbSession):
    """Logout all sessions for current user"""
    user, _ = user_jti
    auth_service = AuthService(db)
    count = await auth_service.logout_all(user.id)
    return {"message": f"Logged out from {count} sessions"}


@router.post("/refresh", response_model=TokenResponse)
async def refresh_token(data: TokenRefresh, db: DbSession):
    """Refresh access token"""
    auth_service = AuthService(db)
    return await auth_service.refresh_token(data.refresh_token)


@router.get("/sessions", response_model=SessionListResponse)
async def get_sessions(user_jti: CurrentUserWithJti, db: DbSession):
    """Get all active sessions for current user"""
    user, jti = user_jti
    auth_service = AuthService(db)
    sessions = await auth_service.get_user_sessions(user.id, jti)
    return SessionListResponse(sessions=sessions)


@router.delete("/sessions/{session_id}")
async def revoke_session(session_id: str, user_jti: CurrentUserWithJti, db: DbSession):
    """Revoke a specific session"""
    user, _ = user_jti
    auth_service = AuthService(db)
    success = await auth_service.revoke_session(session_id, user.id)
    if success:
        return {"message": "Session revoked"}
    return {"message": "Session not found"}
