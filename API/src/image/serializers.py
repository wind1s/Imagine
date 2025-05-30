"""Module serializers for handling UploadedImage serialization."""

from rest_framework import serializers

from .models import UploadedImage


class UploadedImageSerializer(serializers.ModelSerializer):
    """Serializer for the UploadedImage model."""

    image = serializers.ImageField(write_only=True)
    size = serializers.SerializerMethodField()

    class Meta:
        """Metadata configuration for the serializer."""

        model = UploadedImage
        fields = ["id", "image", "uploaded_at", "size"]

    def get_size(self, obj):
        """Return the size of the image if it exists, otherwise None."""
        return obj.image.size if obj.image else None
