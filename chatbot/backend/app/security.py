"""Security, authentication, and role-based authorization for Aegis Backend."""

from typing import Optional, Dict
from fastapi import HTTPException, Security, status, Header
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from app.config import settings
from app.models.schemas import UserProfile, UserRole

security_scheme = HTTPBearer(auto_error=False)

# Token registry mapping secure bearer tokens to user profiles
# In production, this can also verify JWT or database sessions.
KNOWN_TOKENS: Dict[str, UserProfile] = {
    settings.AUTH_SECRET_KEY: UserProfile(
        user_id="usr_admin",
        username="Aegis Administrator",
        role=UserRole.ADMIN
    ),
    "student-guest-token-2026": UserProfile(
        user_id="usr_student_demo",
        username="Student User",
        role=UserRole.STUDENT
    )
}

def authenticate_user(
    auth: Optional[HTTPAuthorizationCredentials] = Security(security_scheme),
    x_user_id: Optional[str] = Header(default=None, alias="X-Aegis-User-Id")
) -> UserProfile:
    """
    Validates bearer token and returns authenticated UserProfile.
    Rejects unauthorized access with 401 Unauthorized.
    """
    if not auth or not auth.credentials:
        # Check if local development default key is allowed
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid authentication token. Provide Authorization: Bearer <token>",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = auth.credentials.strip()
    user = KNOWN_TOKENS.get(token)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication token is invalid or expired.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # If the user is admin and specifies an explicit user context for impersonation/testing, allow it safely
    if user.role == UserRole.ADMIN and x_user_id and x_user_id != user.user_id:
        return UserProfile(
            user_id=x_user_id,
            username=f"Scoped User ({x_user_id})",
            role=UserRole.STUDENT
        )

    return user

def require_admin(user: UserProfile = Security(authenticate_user)) -> UserProfile:
    """Enforces that the authenticated user possesses the ADMIN role."""
    if user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Forbidden: Administrative privileges required."
        )
    return user

def verify_user_ownership(requested_user_id: str, current_user: UserProfile) -> None:
    """Strictly ensures a user can only read/write their own records unless admin."""
    if current_user.role != UserRole.ADMIN and current_user.user_id != requested_user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Forbidden: Cannot access or modify records of another user."
        )
