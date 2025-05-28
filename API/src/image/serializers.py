"""Module serializers for handling UploadedImage serialization."""

from rest_framework import serializers

from .models import UploadedImage


class UploadedImageSerializer(serializers.ModelSerializer):
    """Serializer for UploadedImage model."""

    size = serializers.SerializerMethodField()
    image_url = serializers.SerializerMethodField()

    class Meta:
        """Meta configuration for UploadedImageSerializer."""

        model = UploadedImage
        fields = ["id", "image", "uploaded_at", "size", "image_url"]

    def get_size(self, obj):
        """Return the size of the image."""
        return obj.image.size if obj.image else None

    def get_image_url(self, obj):
        """Return the absolute URL of the image."""
        request = self.context.get("request")
        return request.build_absolute_uri(obj.image.url) if obj.image else None
