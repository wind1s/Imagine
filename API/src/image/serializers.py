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
        user = self.context["request"].user

        # Extract image metadata
        with PILImage.open(image_file) as img:
            width, height = img.size

        # Get target album if specified
        target_album = None
        if album_id:
            try:
                target_album = Album.objects.get(id=album_id)
            except Album.DoesNotExist:
                raise ValidationError({"album_id": "Album not found."}) from None

        # Set initial visibility - inherit from album if specified, otherwise use default
        initial_visibility = target_album.visibility if target_album else "private"

        validated_data.update(
            {
                "width": width,
                "height": height,
                "owner": user,
                "visibility": initial_visibility,
            }
        )

        with transaction.atomic():
            # Create the image instance
            image_instance = super().create(validated_data)

            # Add to specified album and inherit its permissions
            if target_album:
                image_instance.albums.add(target_album)
                self._inherit_album_permissions(image_instance, target_album)

            # Add to "All Images" album (this should not override the main album's settings)
            all_images_album, _ = Album.objects.get_or_create(
                owner=user, name=settings.ALL_IMAGES_NAME
            )
            image_instance.albums.add(all_images_album)

        return image_instance

    def _inherit_album_permissions(self, image, album):
        """Make the image inherit all permissions from the album."""
        # Get all album permissions
        album_permissions = album.permissions.all()

        # Create corresponding image permissions
        image_permissions = [
            ImagePermission(
                image=image, user=album_perm.user, permission=album_perm.permission
            )
            for album_perm in album_permissions
        ]

        if image_permissions:
            ImagePermission.objects.bulk_create(image_permissions)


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

        if permissions_data is not None and method == "PATCH":
            self._merge_permissions(instance, permissions_data)

        return Response(status=status.HTTP_200_OK)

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
