"""Module for message and metadata classes."""


class Message:
    """Message class for handling message data."""

    def __init__(self, text=""):
        """Initialize a Message instance with the given text.

        :param text: The text of the message.
        """
        self.metadata = Metadata()
        self.text = text


class Metadata:
    """Metadata class for storing API information."""

    def __init__(self):
        """Initialize a new Metadata instance with default API and branch values."""
        self.api = "api_django_python_hello-world"
        self.branch = "basic-role-based-access-control"
