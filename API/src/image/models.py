"""Module representing Django models for handling uploaded images."""

import logging
import os
import uuid
from datetime import datetime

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


smart_image_path = SmartImagePath()


class UploadedImage(models.Model):
    """Model representing an uploaded image."""

    id = models.UUIDField(
        primary_key=True, default=uuid.uuid4, editable=False, unique=True
    )
    image = models.ImageField(upload_to=smart_image_path)
    uploaded_at = models.DateTimeField(auto_now_add=True)
