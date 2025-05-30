"""Module for serializers used in the messages API."""

from rest_framework import serializers


class MetadataSerializer(serializers.Serializer):
    """Serializer for metadata."""

    api = serializers.CharField()
    branch = serializers.CharField()


class MessageSerializer(serializers.Serializer):
    """Serializer for a message."""

    text = serializers.CharField()
    metadata = MetadataSerializer()
