"""
Token validation adapter for this project.

Where tokens are issued by this application we prefer to validate them
using the project's symmetric secret via `app.core.security.decode_token`.
This adapter exposes `validate_token` for compatibility with legacy
code that expects the `TokenPayload` model and the legacy exception
types from `app.auth.exceptions`.
"""

from fastapi import HTTPException
from app.core.security import decode_token
from app.auth.exceptions import InvalidTokenError, ExpiredTokenError
from app.auth.models import TokenPayload
import logging

logger = logging.getLogger(__name__)


def validate_token(token: str) -> TokenPayload:
    """Validate a JWT token and return a parsed `TokenPayload`.

    This will use `decode_token` (which uses the project's `SECRET_KEY`
    and algorithm). Errors are mapped to the legacy auth exceptions so
    callers that catch those types continue to work.
    """
    try:
        payload_dict = decode_token(token)
    except HTTPException as e:
        detail = getattr(e, "detail", str(e))
        # Try to detect expiry from message; decode_token raises 401 for both
        if isinstance(detail, str) and "expired" in detail.lower():
            logger.warning("Token expired during decode")
            raise ExpiredTokenError(detail)
        logger.warning(f"Invalid token during decode: {detail}")
        raise InvalidTokenError(detail)
    except Exception as e:
        logger.error(f"Unexpected error decoding token: {e}")
        raise InvalidTokenError(str(e))

    try:
        payload = TokenPayload(**payload_dict)
        return payload
    except Exception as e:
        logger.error(f"Failed to parse token payload into model: {e}")
        raise InvalidTokenError(str(e))
