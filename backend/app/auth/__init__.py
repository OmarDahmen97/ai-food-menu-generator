"""
Authentication module for FastAPI with external Auth Server.

This module provides JWT-based authentication using JWKS validation.
"""
from app.auth.dependencies import get_current_user
from app.auth.exceptions import (
    AuthenticationError,
    InvalidTokenError,
    ExpiredTokenError,
    JWKSFetchError,
    InsufficientPermissionsError,
)
from app.auth.models import TokenPayload, AuthUser
from app.auth.token_validator import validate_token
from app.auth.jwks import get_jwks, clear_jwks_cache

__all__ = [
    # Dependencies
    "get_current_user",

    # Exceptions
    "AuthenticationError",
    "InvalidTokenError",
    "ExpiredTokenError",
    "JWKSFetchError",
    "InsufficientPermissionsError",

    # Models
    "TokenPayload",
    "AuthUser",

    # Functions
    "validate_token",
    "get_jwks",
    "clear_jwks_cache",
]
