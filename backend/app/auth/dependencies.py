"""
Compatibility wrappers that delegate to the project's canonical
authentication dependencies in `app.api.deps`.

This module provides the same exported symbols as the legacy auth
package so other code that imports `app.auth.dependencies` continues
to work but uses the existing, project-integrated implementations.
"""

from app.api import deps as api_deps

# Re-export commonly used dependency callables/aliases from app.api.deps
get_current_user = api_deps.get_current_active_user
get_current_user_with_jti = api_deps.get_current_user_with_jti
get_client_info = api_deps.get_client_info

# Type aliases and DB session dependency
DbSession = api_deps.DbSession
CurrentUser = api_deps.CurrentUser
CurrentUserWithJti = api_deps.CurrentUserWithJti

__all__ = [
    "get_current_user",
    "get_current_user_with_jti",
    "get_client_info",
    "DbSession",
    "CurrentUser",
    "CurrentUserWithJti",
]
