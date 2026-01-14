"""
API Dependencies for authentication and database access.
"""
from typing import Annotated
from fastapi import Depends, HTTPException, status, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import User, Session
from app.services.auth_service import AuthService
from app.core.security import decode_token, verify_token_type
from app.core.exceptions import UnauthorizedException


# HTTP Bearer token security scheme
security = HTTPBearer()


async def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Annotated[AsyncSession, Depends(get_db)]
) -> tuple[User, str]:
    """
    Get the current authenticated user from JWT token.
    Returns (user, jti) tuple.
    """
    token = credentials.credentials

    # Decode and validate token
    payload = decode_token(token)

    if not verify_token_type(payload, "access"):
        raise UnauthorizedException("Invalid token type")

    jti = payload.get("jti")
    if not jti:
        raise UnauthorizedException("Invalid token")

    # Validate session
    auth_service = AuthService(db)
    session = await auth_service.validate_session(jti)

    if not session:
        raise UnauthorizedException("Session expired or revoked")

    if not session.user or not session.user.is_active:
        raise UnauthorizedException("User not found or disabled")

    return session.user, jti


async def get_current_active_user(
    user_data: Annotated[tuple[User, str], Depends(get_current_user)]
) -> User:
    """Get just the current user without the JTI"""
    user, _ = user_data
    return user


async def get_current_user_with_jti(
    user_data: Annotated[tuple[User, str], Depends(get_current_user)]
) -> tuple[User, str]:
    """Get current user with JTI for session operations"""
    return user_data


def get_client_info(request: Request) -> tuple[str, str]:
    """Extract client IP and user agent from request"""
    ip = request.client.host if request.client else "unknown"
    user_agent = request.headers.get("user-agent", "unknown")
    return ip, user_agent


# Type aliases for cleaner dependency injection
DbSession = Annotated[AsyncSession, Depends(get_db)]
CurrentUser = Annotated[User, Depends(get_current_active_user)]
CurrentUserWithJti = Annotated[tuple[User, str], Depends(get_current_user_with_jti)]
