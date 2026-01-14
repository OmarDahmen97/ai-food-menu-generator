"""Tests for authentication token validation.

Covers local JWT creation and the `validate_token` adapter behavior:
- successful validation
- expired token handling
- invalid token handling
"""

import pytest
from datetime import timedelta

from app.core.security import create_access_token
from app.auth.token_validator import validate_token
from app.auth.exceptions import ExpiredTokenError, InvalidTokenError
from fastapi import HTTPException


def test_local_token_validation():
    """Create a token with project secret and validate it."""
    token = create_access_token(user_id="u-test", username="tester", jti="jti-1")
    payload = validate_token(token)
    assert payload.sub == "u-test"


def test_validate_token_expired():
    """Tokens that are already expired should raise ExpiredTokenError."""
    token = create_access_token(
        user_id="u-expired",
        username="expired",
        jti="jti-exp",
        expires_delta=timedelta(seconds=-10),
    )

    with pytest.raises(ExpiredTokenError):
        validate_token(token)


def test_validate_token_invalid():
    """Malformed or tampered tokens should raise InvalidTokenError."""
    bad = "this.is.not.a.valid.token"
    with pytest.raises((InvalidTokenError, HTTPException)):
        validate_token(bad)
