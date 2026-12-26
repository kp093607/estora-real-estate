"""Role-based access control permissions for ESTORA."""
from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsAdminRole(BasePermission):
    """Allow access only to authenticated users with admin role or staff flag."""

    message = "Administrator privileges are required for this operation."

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and (getattr(user, "role", None) == "admin" or user.is_superuser or user.is_staff)
        )


class IsAdminOrReadOnly(BasePermission):
    """Allow safe read operations to anyone, and write operations only to admins."""

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and (getattr(user, "role", None) == "admin" or user.is_superuser or user.is_staff)
        )


class IsAdminOrAssignedAgentWrite(BasePermission):
    """
    Allow safe read access publicly; creation/deletion for admins;
    updates for admins or the agent assigned to the property.
    """

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        user = request.user
        if not (user and user.is_authenticated):
            return False
        role = getattr(user, "role", None)
        if request.method == "POST":
            return role == "admin" or user.is_staff or user.is_superuser
        if request.method == "DELETE":
            return role == "admin" or user.is_staff or user.is_superuser
        return role in ("admin", "agent") or user.is_staff or user.is_superuser

    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        user = request.user
        if getattr(user, "role", None) == "admin" or user.is_staff or user.is_superuser:
            return True
        if request.method in ("PUT", "PATCH") and getattr(user, "role", None) == "agent":
            agent_profile = getattr(user, "agent_profile", None)
            return bool(agent_profile and obj.agent_id == agent_profile.id)
        return False


class IsOwnerOrAdmin(BasePermission):
    """Restrict object access to its owner or an administrator."""

    def has_object_permission(self, request, view, obj):
        user = request.user
        if not (user and user.is_authenticated):
            return False
        if getattr(user, "role", None) == "admin" or user.is_staff or user.is_superuser:
            return True
        return getattr(obj, "user_id", None) == user.id
