from rest_framework import permissions


class IsAdminOrTeacher(permissions.BasePermission):
    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and (user.is_staff or user.role in ['admin', 'teacher']))


class IsAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and (user.is_staff or user.role == 'admin'))


class IsTeacherOwnerOrAdmin(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        user = request.user
        if user.is_staff or user.role == 'admin':
            return True
        teacher = getattr(obj, 'teacher', None) or getattr(obj, 'created_by', None)
        if teacher is None and hasattr(obj, 'course'):
            teacher = obj.course.teacher
        if teacher is None and hasattr(obj, 'lesson'):
            teacher = obj.lesson.course.teacher
        return teacher == user
