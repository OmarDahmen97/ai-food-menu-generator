"""
JWKS (JSON Web Key Set) fetching and caching for token validation.

This module handles discovering and fetching public keys from the TourismX auth server
for validating JWT token signatures.
"""
import time
import threading
from typing import Optional
import httpx

from app.config import settings
from app.auth.exceptions import JWKSFetchError
import logging

logger = logging.getLogger(__name__)


class JWKSCache:
    """
    Thread-safe JWKS cache with TTL (Time To Live).

    Caches JWKS responses to avoid network calls on every token validation.
    Automatically refreshes when cache expires.
    """

    def __init__(self, cache_ttl_seconds: int = 3600):
        """
        Initialize JWKS cache.

        Args:
            cache_ttl_seconds: Cache TTL in seconds (default: 1 hour)
        """
        self._cache: Optional[dict] = None
        self._cache_time: Optional[float] = None
        self._ttl = cache_ttl_seconds
        self._lock = threading.Lock()
        self._jwks_url: Optional[str] = None

    def _discover_jwks_url(self) -> str:
        """
        Discover JWKS URL from OpenID Connect configuration endpoint.

        Returns:
            str: JWKS URL

        Raises:
            JWKSFetchError: If JWKS URL cannot be discovered
        """
        # Use configured URL if provided
        if settings.JWKS_URL:
            logger.info(f"Using configured JWKS URL: {settings.JWKS_URL}")
            return settings.JWKS_URL

        # Discover from OpenID configuration
        openid_config_url = settings.OPENID_CONFIG_URL or f"{settings.AUTH_SERVER_URL}/.well-known/openid-configuration"
        logger.info(f"Discovering JWKS URL from OpenID configuration: {openid_config_url}")

        try:
            with httpx.Client(timeout=10.0, follow_redirects=True) as client:
                response = client.get(openid_config_url)
                response.raise_for_status()
                config = response.json()
                jwks_uri = config.get("jwks_uri")

                if not jwks_uri:
                    raise JWKSFetchError("JWKS URI not found in OpenID configuration")

                logger.info(f"Discovered JWKS URL: {jwks_uri}")
                return jwks_uri

        except httpx.HTTPError as e:
            logger.warning(f"Error fetching OpenID configuration: {e}, trying fallback URLs")

            # Try common ABP Framework JWKS endpoints
            fallback_urls = [
                f"{settings.AUTH_SERVER_URL}/.well-known/jwks",
                f"{settings.AUTH_SERVER_URL}/connect/jwks",
                f"{settings.AUTH_SERVER_URL}/.well-known/openid-configuration/jwks",
            ]

            for url in fallback_urls:
                try:
                    logger.info(f"Trying fallback JWKS URL: {url}")
                    with httpx.Client(timeout=5.0, follow_redirects=True) as client:
                        response = client.get(url)
                        response.raise_for_status()
                        # Verify it's JWKS format
                        data = response.json()
                        if "keys" in data:
                            logger.info(f"Found working JWKS endpoint: {url}")
                            return url
                except Exception:
                    continue

            raise JWKSFetchError("Could not discover JWKS URL from any source")

    def _fetch_jwks(self, jwks_url: str) -> dict:
        """
        Fetch JWKS from auth server.

        Args:
            jwks_url: JWKS endpoint URL

        Returns:
            dict: JWKS response with public keys

        Raises:
            JWKSFetchError: If JWKS cannot be fetched
        """
        logger.info(f"Fetching JWKS from: {jwks_url}")

        try:
            with httpx.Client(timeout=10.0, follow_redirects=True) as client:
                response = client.get(jwks_url)
                response.raise_for_status()
                jwks = response.json()

                # Validate JWKS format
                if "keys" not in jwks:
                    raise JWKSFetchError("Invalid JWKS response: missing 'keys' field")

                logger.info(f"Successfully fetched {len(jwks.get('keys', []))} public keys")
                return jwks

        except httpx.HTTPError as e:
            raise JWKSFetchError(f"Failed to fetch JWKS: {e}")

    def get_jwks(self) -> dict:
        """
        Get JWKS with caching.

        Returns cached JWKS if still valid, otherwise fetches fresh JWKS.
        Thread-safe for concurrent access.

        Returns:
            dict: JWKS response with public keys

        Raises:
            JWKSFetchError: If JWKS cannot be fetched
        """
        current_time = time.time()

        with self._lock:
            # Check if cache is still valid
            if self._cache and self._cache_time and (current_time - self._cache_time) < self._ttl:
                logger.debug("Using cached JWKS")
                return self._cache

            # Cache expired or doesn't exist, fetch new JWKS
            logger.info("JWKS cache expired or empty, fetching fresh JWKS")

            # Discover JWKS URL if not cached
            if not self._jwks_url:
                self._jwks_url = self._discover_jwks_url()

            # Fetch fresh JWKS
            self._cache = self._fetch_jwks(self._jwks_url)
            self._cache_time = current_time

            return self._cache

    def clear_cache(self):
        """Clear the JWKS cache (useful for testing or forced refresh)."""
        with self._lock:
            self._cache = None
            self._cache_time = None
            logger.info("JWKS cache cleared")


# Global JWKS cache instance
_jwks_cache = JWKSCache(cache_ttl_seconds=settings.JWKS_CACHE_TTL_SECONDS)


def get_jwks() -> dict:
    """
    Get JWKS (convenience function for global cache).

    Returns:
        dict: JWKS response with public keys

    Raises:
        JWKSFetchError: If JWKS cannot be fetched
    """
    return _jwks_cache.get_jwks()


def clear_jwks_cache():
    """Clear the global JWKS cache (convenience function)."""
    _jwks_cache.clear_cache()
