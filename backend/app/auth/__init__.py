"""Authentication compatibility package for this project.

Exports a small, stable surface compatible with the legacy auth
package while delegating behavior to the application's canonical
auth utilities.
"""

from app.auth.dependencies import get_current_user
from app.auth.exceptions import (
    InvalidTokenError,
    ExpiredTokenError,
    JWKSFetchError,
    InsufficientPermissionsError,
)
from app.auth.models import TokenPayload, AuthUser
from app.auth.token_validator import validate_token
from app.auth.jwks import get_jwks, clear_jwks_cache

__all__ = [
    "get_current_user",
    "InvalidTokenError",
    "ExpiredTokenError",
    "JWKSFetchError",
    "InsufficientPermissionsError",
    "TokenPayload",
    "AuthUser",
    "validate_token",
    "get_jwks",
    "clear_jwks_cache",
]
