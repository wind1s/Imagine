"""Module provides token authentication functionality using Auth0 tokens with Django REST framework SimpleJWT."""

from rest_framework_simplejwt.tokens import AccessToken


class Auth0Token(AccessToken):
    """Token class for Auth0 that validates the expiration date only."""

    def verify(self):
        """Validate only the expiration date as the signature and all the other claims are validated on token initializer."""
        self.check_exp()
