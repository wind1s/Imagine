"""Utility functions for the API application."""

from django.db.models import Q


def is_admin(request):
    """Determine if the user is an admin either by Django staff/superuser status or Auth token permissions."""
    user = request.user
    is_django_admin = user and (user.is_staff or user.is_superuser)
    auth = request.auth
    is_auth_admin = auth and "role:admin" in auth.get("permissions", [])
    return is_django_admin or is_auth_admin


def is_owner_or_admin(request, obj):
    """Return True if the current user is either the owner of the object or an admin."""
    return obj.owner == request.user or is_admin(request)


def imagine_object_query(base_queryset, user):
    """Return a standard imagine query on a base queryset. Picks all owned objects and object that are not private and user has permissions on."""
    # 1. All object the user owns (any visibility)
    owned_objects = Q(owner=user)

    # 2. Shared object: user has permission and are not private.
    shared_object = Q(permissions__user=user) & ~Q(visibility="private")
    # Combine both
    query = owned_objects | shared_object

    return base_queryset.filter(query).distinct()
