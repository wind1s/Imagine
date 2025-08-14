"""Serializers for handling images in the application."""

from album.models import Album
from app.permissions import get_object_permission
from app.serializers import UserSerializer
from django.conf import settings
from django.contrib.auth.models import User
from django.db import transaction
from PIL import Image as PILImage
from rest_framework import status
from rest_framework.response import Response
from rest_framework.serializers import (
    CharField,
    ModelSerializer,
    SerializerMethodField,
    UUIDField,
    ValidationError,
)

from .models import Image, ImagePermission


class ImageUploadSerializer(ModelSerializer):
    """Serializer for handling image uploads."""

    album_id = UUIDField(write_only=True, required=False, allow_null=True)

    class Meta:
        """Serializer metadata for ImageUploadSerializer."""

        model = Image
        fields = ["id", "image", "album_id"]
        extra_kwargs = {"image": {"write_only": True}}

    def create(self, validated_data):
        """Create a new Image instance with metadata extracted from the uploaded image file."""
        album_id = validated_data.pop("album_id", None)
        image_file = validated_data["image"]

        # Extract image metadata
        with PILImage.open(image_file) as img:
            width, height = img.size

        validated_data.update(
            {
                "width": width,
                "height": height,
                "owner": self.context["request"].user,
            }
        )

        image_instance = super().create(validated_data)

        # Assign album
        if album_id:
            try:
                album = Album.objects.get(id=album_id)
            except Album.DoesNotExist:
                raise ValidationError({"album_id": "Album not found."}) from None

            image_instance.albums.add(album)

        all_images_album, _ = Album.objects.get_or_create(
            owner=self.context["request"].user, name=settings.ALL_IMAGES_NAME
        )
        image_instance.albums.add(all_images_album)

        return image_instance


class ImagePermissionSerializer(ModelSerializer):
    """Serializer for handling image permission details for images."""

    user = UserSerializer(read_only=True)
    username = CharField(write_only=True)

    class Meta:
        """Serializer metadata for ImagePermissionSerializer."""

        model = ImagePermission
        fields = ["user", "username", "permission"]

    def validate_username(self, value):
        """Validate that the username exists."""
        try:
            User.objects.get(username=value)
        except User.DoesNotExist:
            raise ValidationError(
                f"User with username '{value}' does not exist."
            ) from None
        return value

    def create(self, validated_data):
        """Override create to handle username lookup."""
        username = validated_data.pop("username")
        user = User.objects.get(username=username)
        validated_data["user"] = user
        return super().create(validated_data)


class ImageSerializer(ModelSerializer):
    """Serializer for the Image model, providing representation of the image, its owner, visibility, permissions, dimensions, and computed user permission."""

    owner = UserSerializer(read_only=True)
    permissions = ImagePermissionSerializer(many=True, read_only=True)
    user_permission = SerializerMethodField()

    class Meta:
        """Metadata for the ImageSerializer serializer."""

        model = Image
        fields = [
            "id",
            "name",
            "owner",
            "visibility",
            "permissions",
            "width",
            "height",
            "user_permission",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "owner",
            "width",
            "height",
            "created_at",
            "updated_at",
        ]

    def __init__(self, *args, **kwargs):
        """Initialize the serializer, optionally filtering fields based on provided kwargs."""
        # Pop 'fields' from kwargs (if provided)
        fields = kwargs.pop("fields", None)

        # Call the superclass init
        super().__init__(*args, **kwargs)

        if fields is not None:
            # Drop any fields not specified in `fields`
            allowed = set(fields)
            existing = set(self.fields.keys())
            for field_name in existing - allowed:
                self.fields.pop(field_name)

    def get_user_permission(self, obj):
        """Return current user's permission level for this album."""
        request = self.context["request"]

        return get_object_permission(request, obj)


class ImageUpdateSerializer(ModelSerializer):
    """Serializer for updating field of images."""

    permissions = ImagePermissionSerializer(many=True, required=False)

    class Meta:
        """Metadata for the ImageUpdateSerializer serializer."""

        model = Image
        fields = ["name", "permissions"]

    def update(self, instance, validated_data):
        """Update the Image instance with the provided validated data and adjust permissions based on the request method."""
        request = self.context["request"]
        method = request.method
        permissions_data = validated_data.pop("permissions", None)

        # Update simple fields like name
        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        instance.save()

        if permissions_data is not None:
            if method == "PUT":
                self._replace_permissions(instance, permissions_data)
            elif method == "PATCH":
                self._merge_permissions(instance, permissions_data)

        return Response(status=status.HTTP_200_OK)

    def _replace_permissions(self, image, new_permissions):
        """Fully replace permissions (used for PUT)."""
        with transaction.atomic():
            image.permissions.exclude(user=image.owner).delete()
            self._apply_permissions(image, new_permissions)

    def _merge_permissions(self, image, patch_permissions):
        """Partial update permissions (used for PATCH)."""
        with transaction.atomic():
            self._apply_permissions(image, patch_permissions)

    def _apply_permissions(self, image, permissions_data):
        """Create or update permissions, prevent assigning to owner."""
        owner_username = image.owner.username
        existing = {perm.user.username: perm for perm in image.permissions.all()}

        for perm_data in permissions_data:
            username = perm_data["username"]
            permission_level = perm_data["permission"]

            if username == owner_username:
                raise ValidationError("Cannot assign permission to the image owner.")

            user = User.objects.get(username=username)

            if username in existing:
                perm = existing[username]
                if perm.permission != permission_level:
                    perm.permission = permission_level
                    perm.save()
            else:
                ImagePermission.objects.create(
                    image=image, user=user, permission=permission_level
                )
