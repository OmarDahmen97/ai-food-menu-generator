"""
Pydantic models for authentication.
"""

from typing import List, Optional, Union
from pydantic import BaseModel, Field


class TokenPayload(BaseModel):
    """
    JWT token payload structure.

    Represents the claims contained in a validated JWT token from TourismX auth server.
    """

    sub: str  # User ID (subject)
    iss: Optional[str] = None  # Issuer
    exp: int  # Expiration timestamp
    iat: int  # Issued at timestamp
    aud: Optional[Union[str, List[str]]] = None  # Audience (can be string or list)

    # User info claims
    preferred_username: Optional[str] = None
    unique_name: Optional[str] = None
    given_name: Optional[str] = None
    family_name: Optional[str] = None
    email: Optional[str] = None
    email_verified: Optional[str] = None  # String "True" or "False"

    # Custom claims from TourismX
    arabicName: Optional[str] = None
    englishName: Optional[str] = None
    nationalId: Optional[str] = None
    role: Optional[Union[str, List[str]]] = None

    # Session info
    session_id: Optional[str] = None
    jti: Optional[str] = None  # JWT ID

    class Config:
        # Allow extra fields (token may have additional claims)
        extra = "allow"


class AuthUser(BaseModel):
    """
    User details extracted from validated token.

    This represents the authenticated user's information that will be stored in the database.
    """

    user_id: str = Field(..., description="Unique user identifier from token sub claim")
    username: Optional[str] = Field(None, description="Username from token")
    email: Optional[str] = Field(None, description="Email address")
    email_verified: bool = Field(False, description="Email verification status")
    name: str = Field(..., description="Display name")
    given_name: Optional[str] = Field(None, description="First name")
    family_name: Optional[str] = Field(None, description="Last name")
    arabic_name: Optional[str] = Field(None, description="Arabic name")
    english_name: Optional[str] = Field(None, description="English name")
    roles: List[str] = Field(default_factory=list, description="User roles")
    is_admin: bool = Field(False, description="Whether user has admin role")
