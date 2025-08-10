"""Models for album and album permission used in the Django application."""

import uuid

from app.permissions import IsAdminOrOwnerOrHasPermission
from django.contrib.auth.models import User
from django.db import models


class Album(models.Model):
    """Model representing an image album with metadata and associations."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(
        max_length=255, default="Untitled Album"
    )  # This is the editable name field
    owner = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="owned_albums"
    )
    visibility = models.CharField(
        max_length=10,
        choices=IsAdminOrOwnerOrHasPermission.VISIBILITY_TYPES,
        default="private",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        """Metadata for Album model."""

        ordering = ["-created_at"]

    def __str__(self):
        """Return the album's string representation."""
        return f"{self.name} - {self.owner.username}"


class AlbumPermission(models.Model):
    """Model representing album permissions that grant specific access levels to users."""

    album = models.ForeignKey(
        Album, on_delete=models.CASCADE, related_name="permissions"
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    permission = models.CharField(
        max_length=10,
        choices=IsAdminOrOwnerOrHasPermission.PERMISSION_TYPES,
        default="read",
    )

    class Meta:
        """Metadata for AlbumPermission model."""

        unique_together = ["album", "user"]
