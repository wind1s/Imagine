"""Module representing Django models for handling uploaded images."""

import logging
import os
import uuid
from datetime import datetime

from album.models import Album
from app.permissions import IsAdminOrOwnerOrHasPermission
from django.contrib.auth.models import User
from django.core.validators import FileExtensionValidator
from django.db import models
from django.utils.deconstruct import deconstructible

logger = logging.getLogger(__name__)


@deconstructible
class SmartImagePath:
    """Callable class to generate a unique and balanced file path for uploaded images."""

    def __call__(self, instance, filename):
        """Generate a unique and balanced file path for the uploaded image.

        Args:
            instance: The model instance this file is associated with.
            filename: The original name of the uploaded file.

        Returns:
            str: A unique file path for storing the image.

        """
        time_now = datetime.now()
        unique_id = str(instance.id)

        # Create balanced structure
        return os.path.join(
            str(time_now.year),
            f"{time_now.month:02d}",
            unique_id[:2],  # 256 possible subdirectories
            f"{unique_id}",
        )


upload_to = SmartImagePath()


class Image(models.Model):
    """Model representing an uploaded image with metadata and associations."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(
        max_length=255, default="Untitled Image"
    )  # This is the editable name field
    image = models.ImageField(
        upload_to=upload_to,
        validators=[
            FileExtensionValidator(
                allowed_extensions=["jpg", "jpeg", "png", "gif", "webp"]
            )
        ],
    )
    owner = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="owned_images"
    )
    albums = models.ManyToManyField(Album, related_name="images", blank=True)
    visibility = models.CharField(
        max_length=10,
        choices=IsAdminOrOwnerOrHasPermission.VISIBILITY_TYPES,
        default="private",
    )
    width = models.PositiveIntegerField()
    height = models.PositiveIntegerField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        """Metadata for the Image model."""

        ordering = ["-created_at"]

    def __str__(self):
        """Return a string representation of the image."""
        return f"{self.name or 'Untitled'} - {self.owner.username}"


class ImagePermission(models.Model):
    """Model representing a permission granted to a user for an image."""

    image = models.ForeignKey(
        Image, on_delete=models.CASCADE, related_name="permissions"
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    permission = models.CharField(
        max_length=10,
        choices=IsAdminOrOwnerOrHasPermission.PERMISSION_TYPES,
        default="read",
    )

    class Meta:
        """Metadata for ImagePermission."""

        unique_together = ["image", "user"]
