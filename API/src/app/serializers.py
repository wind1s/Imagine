"""Serializers module for the API application."""

from django.contrib.auth.models import User
from rest_framework import serializers


class UserSerializer(serializers.ModelSerializer):
    """Serializer for the Django User model."""

    class Meta:
        """Meta class for UserSerializer."""

        model = User
        fields = ["id", "username"]
