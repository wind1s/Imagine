"""Utils for project wide settings and configurations."""

from django.conf import settings
from django.contrib.staticfiles import finders


def add_ignores(ignore_patterns):
    """Append ignore patterns from settings to the provided list."""
    ignore = settings.STATICFILES_FINDERS_IGNORE

    if ignore:
        if ignore_patterns:
            ignore_patterns.extend(ignore)
        else:
            ignore_patterns = ignore

    return ignore_patterns


class FileSystemFinderIgnore(finders.FileSystemFinder):
    """Custom FileSystemFinder that ignores certain patterns."""

    def list(self, ignore_patterns):
        """Override the list method to add ignore patterns."""
        return super().list(add_ignores(ignore_patterns))


class AppDirectoriesFinderIgnore(finders.AppDirectoriesFinder):
    """Custom AppDirectoriesFinder that ignores certain patterns."""

    def list(self, ignore_patterns):
        """Override the list method to add ignore patterns."""
        return super().list(add_ignores(ignore_patterns))


class DefaultStorageFinderIgnore(finders.DefaultStorageFinder):
    """Custom DefaultStorageFinder that ignores certain patterns."""

    def list(self, ignore_patterns):
        """Override the list method to add ignore patterns."""
        return super().list(add_ignores(ignore_patterns))
