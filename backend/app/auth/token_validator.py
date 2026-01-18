"""
JWT token validation using JWKS (JSON Web Key Set).

This module handles validating JWT tokens from TourismX auth server using RSA signature verification.
"""
from typing import Optional
from jose import ExpiredSignatureError, jwt, JWTError

from app.config import settings
from app.auth.jwks import get_jwks
from app.auth.exceptions import InvalidTokenError, ExpiredTokenError
from app.auth.models import TokenPayload
import logging

logger = logging.getLogger(__name__)


class TokenValidator:
    """
    JWT token validator using JWKS for signature verification.

    Validates tokens using production-grade RSA signature verification with public keys
    fetched from the TourismX auth server.
    """

    def __init__(self):
        """Initialize token validator."""
        self.algorithm = settings.TOKEN_ALGORITHM
        self.issuer = settings.TOKEN_ISSUER

    def _find_rsa_key(self, token: str, jwks: dict) -> Optional[dict]:
        """
        Find the RSA public key that matches the token's key ID (kid).

        Args:
            token: JWT token string
            jwks: JWKS response with public keys

        Returns:
            Optional[dict]: RSA public key or None if not found

        Raises:
            InvalidTokenError: If token header cannot be read
        """
        try:
            # Get the key ID from token header (without verifying signature)
            unverified_header = jwt.get_unverified_header(token)
        except JWTError as e:
            logger.error(f"Error reading token header: {e}")
            raise InvalidTokenError(f"Malformed token header: {e}")

        kid = unverified_header.get("kid")
        if not kid:
            raise InvalidTokenError("Token missing 'kid' in header")

        logger.debug(f"Token Key ID (kid): {kid}")

        # Find matching key in JWKS
        for key in jwks.get("keys", []):
            if key.get("kid") == kid:
                logger.debug(f"Found matching public key for kid: {kid}")
                return {
                    "kty": key["kty"],
                    "kid": key["kid"],
                    "use": key.get("use", "sig"),
                    "n": key["n"],
                    "e": key["e"]
                }

        logger.error(f"No matching public key found for kid: {kid}")
        raise InvalidTokenError(f"No public key found for kid: {kid}")

    def validate_token(self, token: str) -> TokenPayload:
        """
        Validate JWT token using JWKS (production-grade validation).

        This method:
        Verifies token signature using RSA public key
        Checks token expiration
        Validates issuer
        Skips audience validation (token has multiple audiences)S

        Args:
            token: JWT token string

        Returns:
            TokenPayload: Validated token payload

        Raises:
            InvalidTokenError: If token is malformed or invalid
            ExpiredTokenError: If token has expired
        """
        logger.debug("Validating token using JWKS...")

        # Step 1: Get JWKS (from cache or fetch)
        try:
            jwks = get_jwks()
        except Exception as e:
            logger.error(f"Failed to fetch JWKS: {e}")
            raise InvalidTokenError(f"Cannot fetch JWKS: {e}")

        # Step 2: Find the matching RSA key
        rsa_key = self._find_rsa_key(token, jwks)

        # Step 3: Validate and decode token
        try:
            # Validate token signature and claims
            # Note: We skip audience validation because the token has multiple audiences
            # and python-jose doesn't support validating against a list
            payload_dict = jwt.decode(
                token,
                rsa_key,
                algorithms=[self.algorithm],
                issuer=self.issuer,
                options={
                    "verify_aud": False,  # Skip audience validation (multiple audiences)
                    "verify_iss": True,   # Verify issuer
                    "verify_exp": True,   # Verify expiration
                }
            )

            logger.info("Token validation successful")
            logger.debug(f"Token sub: {payload_dict.get('sub')}")

            # Parse into Pydantic model for validation
            payload = TokenPayload(**payload_dict)
            return payload

        except ExpiredSignatureError:
            logger.warning("Token has expired")
            raise ExpiredTokenError("Token has expired")

        except JWTError as e:
            logger.error(f"Token validation failed: {e}")
            raise InvalidTokenError(f"Token validation failed: {e}")

        except Exception as e:
            logger.error(f"Unexpected error during token validation: {e}")
            raise InvalidTokenError(f"Token validation error: {e}")


# Global token validator instance
_token_validator = TokenValidator()


def validate_token(token: str) -> TokenPayload:
    """
    Validate JWT token (convenience function for global validator).

    Args:
        token: JWT token string

    Returns:
        TokenPayload: Validated token payload

    Raises:
        InvalidTokenError: If token is malformed or invalid
        ExpiredTokenError: If token has expired
    """
    return _token_validator.validate_token(token)
