"""
Lightweight JWKS helper adapted for this project.

This project primarily issues and validates its own JWTs using a
symmetric secret. If you use an external OIDC/JWKS provider, set
`JWKS_URL` in the settings. Otherwise calls to this module will raise
`JWKSFetchError` to make the absence explicit.
"""

from typing import Optional

from app.config import settings
from app.auth.exceptions import JWKSFetchError
import logging

logger = logging.getLogger(__name__)


def get_jwks() -> dict:
    """Return JWKS if a remote JWKS_URL is configured, otherwise raise.

    This keeps behavior explicit: if you expect to validate tokens using
    a remote JWKS endpoint, set `JWKS_URL` in your environment.
    """
    jwks_url: Optional[str] = getattr(settings, "JWKS_URL", None)
    if not jwks_url:
        raise JWKSFetchError(
            "No JWKS_URL configured; using local JWT validation instead"
        )

    # Basic fetch implementation kept intentionally minimal to avoid
    # pulling in network logic until the infra is agreed.
    logger.info(f"JWKS_URL is configured: {jwks_url}")
    raise JWKSFetchError(
        "Remote JWKS fetching is not implemented in this deployment; configure local JWT validation or implement an HTTP client"
    )


def clear_jwks_cache():
    """No-op placeholder to preserve legacy API surface."""
    logger.debug("clear_jwks_cache called (no-op)")
