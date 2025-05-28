"""Module for handling user permissions."""

from rest_framework.permissions import BasePermission


class HasPermission(BasePermission):
    """User is allowed access if has the expected permission."""

    permission = None

    def has_permission(self, request, view):
        """Check if the request has the required permission."""
        return request.auth and self.permission in request.auth.get("permissions", [])

    def has_object_permission(self, request, view, obj):
        """Check object-level permissions by delegating to the global permission check."""
        return self.has_permission(request, view)


class HasAdminPermission(HasPermission):
    """Admin permission class to check access to admin messages."""

    permission = "read:admin-messages"
