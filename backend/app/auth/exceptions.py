"""
Authentication-specific exceptions.

Where possible map to the project's `app.core.exceptions` so upstream
code that expects FastAPI `HTTPException` behavior gets consistent
status codes/headers. We keep names used by the legacy auth package
but back them with appropriate HTTP exceptions.
"""

from app.core import exceptions as core_ex


# Map legacy auth errors to core HTTP exceptions with sensible defaults
class InvalidTokenError(core_ex.UnauthorizedException):
    """Raised when token is malformed or invalid (401)."""

    pass


class ExpiredTokenError(core_ex.UnauthorizedException):
    """Raised when token has expired (401)."""

    pass


class JWKSFetchError(core_ex.ServiceException):
    """Raised when unable to fetch JWKS from auth server (500)."""

    pass


class InsufficientPermissionsError(core_ex.ForbiddenException):
    """Raised when user lacks required permissions (403)."""

    pass
