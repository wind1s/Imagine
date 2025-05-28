"""Views for the messages API."""

from app.permissions import HasAdminPermission
from rest_framework.generics import RetrieveAPIView
from rest_framework.permissions import IsAuthenticated

from messages_api.models import Message
from messages_api.serializers import MessageSerializer


class MessageApiView(RetrieveAPIView):
    """Base view for the messages API."""

    serializer_class = MessageSerializer
    text = None

    def get_object(self):
        """Return the message object."""
        return Message(text=self.text)


class PublicMessageApiView(MessageApiView):
    """Public message API view."""

    text = "The API doesn't require an access token to share this message."


class ProtectedMessageApiView(MessageApiView):
    """Protected message API view."""

    text = "The API successfully validated your access token."
    permission_classes = [IsAuthenticated]


class AdminMessageApiView(MessageApiView):
    """Admin message API view."""

    text = "The API successfully recognized you as an admin."
    permission_classes = [IsAuthenticated, HasAdminPermission]
