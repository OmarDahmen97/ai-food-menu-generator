"""
Authentication-specific exceptions.
"""


class AuthenticationError(Exception):
    """Base exception for authentication errors."""
    pass


class InvalidTokenError(AuthenticationError):
    """Raised when token is malformed or invalid."""
    pass


class ExpiredTokenError(AuthenticationError):
    """Raised when token has expired."""
    pass


class JWKSFetchError(AuthenticationError):
    """Raised when unable to fetch JWKS from auth server."""
    pass


class InsufficientPermissionsError(AuthenticationError):
    """Raised when user lacks required permissions."""
    pass
