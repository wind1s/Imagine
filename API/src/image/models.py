"""Module representing Django models for handling uploaded images."""

from django.db import models


class UploadedImage(models.Model):
    """Model representing an uploaded image."""

    image = models.ImageField(upload_to="media/")
    uploaded_at = models.DateTimeField(auto_now_add=True)
