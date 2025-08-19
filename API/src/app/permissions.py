"""Module for handling user permissions."""

from rest_framework.permissions import SAFE_METHODS, IsAuthenticated

from .utils import is_owner_or_admin


class HasPermission(IsAuthenticated):
    """User is allowed access if has the expected permission."""

    permission = None

    def has_permission(self, request, view):
        """Check if the request has the required permission."""
        return (
            super().has_permission(request, view)
            and request.auth
            and self.permission in request.auth.get("permissions", [])
        )

    def has_object_permission(self, request, view, obj):
        """All checks are made by has_permission."""
        return True


class HasAdminPermission(HasPermission):
    """Admin permission class to check access to admin messages."""

    permission = "role:admin"


class IsAdminOrOwnerOrHasPermission(IsAuthenticated):
    """Custom permission to check if user is admin, owner, or has specific permissions."""

    PERMISSION_TYPES = [
        ("read", "Read Only"),
        ("write", "Read and Write"),
        ("admin", "Full Control"),
        ("none", "No Access"),
    ]

    VISIBILITY_TYPES = [
        ("private", "Private"),
        ("shared", "Shared with specific users"),
        ("public", "Public"),
    ]

    def has_object_permission(self, request, view, obj):
        """Objects require permissions, visibility and owner fields."""
        if not all(
            hasattr(obj, attr) for attr in ("permissions", "visibility", "owner")
        ):
            raise AssertionError(
                "Objects using this permission class need permissions, visibility and owner fields."
            )

        # Owners and admins have full access
        if is_owner_or_admin(request, obj):
            return True

        visibility = obj.visibility
        method = request.method
        user = request.user

        if visibility == "private":
            return False

        # User without granted permission is denied
        permission = obj.permissions.filter(user=user).first()
        if not permission:
            return False

        user_perm = permission.permission

        # Covers shared visibility.
        match user_perm:
            case "none":
                return visibility == "public" and method in SAFE_METHODS
            case "read":
                return method in SAFE_METHODS
            case "write":
                return method != "DELETE"
            case "admin":
                return True
            case _:
                raise AssertionError("Unreachable statement: matching user permission")

        return False


def get_object_permission(request, obj):
    """Return user's permission for this object. Requires visibility and permissions field."""
    user = request.user

    if is_owner_or_admin(request, obj):
        return "admin"

    permission = obj.permissions.filter(user=user).first()

    if obj.visibility == "public":
        return (
            "read"
            if permission is None or permission == "none"
            else permission.permission
        )

    if permission:
        return permission.permission

    return None
