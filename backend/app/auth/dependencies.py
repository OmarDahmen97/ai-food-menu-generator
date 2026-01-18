"""
FastAPI authentication dependencies.

Provides dependency injection for authentication in API endpoints.
Validates Bearer tokens from external auth server using JWKS.
"""
import logging
from typing import List, Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import get_db
from app.models import User
from app.auth.token_validator import validate_token
from app.auth.exceptions import InvalidTokenError, ExpiredTokenError, JWKSFetchError
from app.auth.models import TokenPayload
from app.config import settings

logger = logging.getLogger(__name__)

# HTTP Bearer scheme for extracting tokens from Authorization header
# auto_error=False prevents automatic 403, we handle it manually as 401
security = HTTPBearer(auto_error=False)


def extract_user_data_from_token(payload: TokenPayload) -> dict:
    """
    Extract user details from validated token payload.

    Args:
        payload: Validated token payload

    Returns:
        dict: User data ready for database upsert
    """
    # Extract roles
    roles = payload.role or []
    if isinstance(roles, str):
        roles = [roles]

    # Determine username
    username = payload.preferred_username or payload.unique_name or payload.sub

    # Convert email_verified string to boolean
    email_verified = False
    if payload.email_verified:
        email_verified = str(payload.email_verified).lower() in ("true", "1")

    # Determine display name (fallback chain)
    display_name = (
        payload.given_name or
        payload.englishName or
        username or
        "User"
    )

    return {
        "id": payload.sub,  # Use 'id' to match existing User model
        "username": username,
        "email": payload.email,
        "email_verified": email_verified,
        "name": display_name,
        "given_name": payload.given_name,
        "family_name": payload.family_name,
        "arabic_name": payload.arabicName,
        "english_name": payload.englishName,
        "roles": roles,
        "is_admin": "admin" in roles,
    }


async def upsert_user(db: AsyncSession, user_data: dict) -> User:
    """
    Insert or update user in database based on token data.

    Args:
        db: Async database session
        user_data: User data extracted from token

    Returns:
        User: The upserted user
    """
    # Try to find existing user by ID
    result = await db.execute(
        select(User).where(User.id == user_data["id"])
    )
    user = result.scalar_one_or_none()

    if user:
        # Update existing user
        if user_data.get("username"):
            user.username = user_data["username"]
        if user_data.get("email"):
            user.email = user_data["email"]
        user.is_active = True
    else:
        # Create new user
        user = User(
            id=user_data["id"],
            username=user_data["username"] or user_data["id"],
            email=user_data.get("email") or f"{user_data['id']}@external.auth",
            hashed_password="EXTERNAL_AUTH",  # Placeholder for external auth users
            is_active=True
        )
        db.add(user)

    await db.flush()
    await db.refresh(user)
    return user


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db)
) -> User:
    """
    FastAPI dependency for authentication.

    Validates Bearer token from Authorization header using JWKS,
    and upserts user information to the database.

    If AUTH_ENABLED=false, returns a static user without token validation.

    Args:
        credentials: HTTP Authorization credentials (Bearer token)
        db: Async database session

    Returns:
        User: Authenticated user from database

    Raises:
        HTTPException 401: If token is invalid or expired
        HTTPException 503: If auth server is unavailable
    """
    # Feature flag: Skip authentication if disabled
    if not settings.AUTH_ENABLED:
        logger.warning("Authentication is DISABLED - using static user")
        # Return static user from database
        result = await db.execute(
            select(User).where(User.id == "static-user-v1")
        )
        user = result.scalar_one_or_none()
        if not user:
            # Create static user if it doesn't exist
            user = User(
                id="static-user-v1",
                username="static-user",
                email="static@example.com",
                hashed_password="STATIC_USER",
                is_active=True
            )
            db.add(user)
            await db.flush()
            await db.refresh(user)
        return user

    # Check if credentials were provided
    if credentials is None:
        logger.warning("Authentication failed: no token provided")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authentication token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = credentials.credentials

    # Log first 20 chars of token for debugging (never log full token)
    logger.debug(f"Authenticating token: {token[:20]}...")

    try:
        # Validate token using JWKS
        payload = validate_token(token)
        logger.info(f"Token validated for user: {payload.sub}")

    except ExpiredTokenError:
        logger.warning("Authentication failed: token expired")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token has expired",
            headers={"WWW-Authenticate": "Bearer"},
        )

    except InvalidTokenError as e:
        logger.warning(f"Authentication failed: invalid token - {e}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    except JWKSFetchError as e:
        logger.error(f"Authentication failed: JWKS fetch error - {e}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication service temporarily unavailable",
        )

    except Exception as e:
        logger.error(f"Unexpected authentication error: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication failed",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Extract user data from token
    user_data = extract_user_data_from_token(payload)

    # Upsert user to database
    try:
        user = await upsert_user(db, user_data)
        logger.info(f"User authenticated and upserted: {user.id}")
        return user

    except Exception as e:
        logger.error(f"Failed to upsert user: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to process user authentication",
        )
