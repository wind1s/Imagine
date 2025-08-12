"""Module representing Django models for handling albums."""

from app.permissions import get_object_permission
from app.serializers import UserSerializer
from django.contrib.auth.models import User
from django.db import transaction
from rest_framework import status
from rest_framework.response import Response
from rest_framework.serializers import (
    CharField,
    ModelSerializer,
    SerializerMethodField,
    ValidationError,
)

from .models import Album, AlbumPermission


class AlbumPermissionSerializer(ModelSerializer):
    """Serializer for handling AlbumPermission instances."""

    user = UserSerializer(read_only=True)
    username = CharField(write_only=True)

    class Meta:
        """Meta class for AlbumPermissionSerializer."""

        model = AlbumPermission
        fields = ["id", "user", "username", "permission"]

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


class AlbumSerializer(ModelSerializer):
    """Serializer for representing Album instances with associated permissions and metadata."""

    owner = UserSerializer(read_only=True)
    permissions = AlbumPermissionSerializer(many=True, read_only=True)
    user_permission = SerializerMethodField()

    class Meta:
        """Meta class for AlbumSerializer."""

        model = Album
        fields = [
            "id",
            "name",
            "owner",
            "visibility",
            "permissions",
            "user_permission",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "owner", "created_at", "updated_at"]
        extra_kwargs = {"visibility": {"required": False}}

    def get_user_permission(self, obj):
        """Return current user's permission level for this album."""
        request = self.context["request"]

        return get_object_permission(request, obj)


class AlbumUpdateSerializer(ModelSerializer):
    """Serializer for updating field of images."""

    permissions = AlbumPermissionSerializer(many=True, required=False)

    class Meta:
        """Meta information for AlbumUpdateSerializer."""

        model = Album
        fields = ["name", "visibility", "permissions"]

    def update(self, instance, validated_data):
        """Update an album instance using the validated data."""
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

    def _replace_permissions(self, album, new_permissions):
        """Fully replace permissions (used for PUT)."""
        with transaction.atomic():
            album.permissions.exclude(user=album.owner).delete()
            self._apply_permissions(album, new_permissions)

    def _merge_permissions(self, album, patch_permissions):
        """Partial update permissions (used for PATCH)."""
        with transaction.atomic():
            self._apply_permissions(album, patch_permissions)

    def _apply_permissions(self, album, permissions_data):
        """Create or update permissions, prevent assigning to owner."""
        owner_username = album.owner.username
        existing = {perm.user.username: perm for perm in album.permissions.all()}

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
                AlbumPermission.objects.create(
                    album=album, user=user, permission=permission_level
                )
