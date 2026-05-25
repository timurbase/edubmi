from rest_framework import permissions, viewsets

from users.permissions import IsAdminOrTeacher, IsTeacherOwnerOrAdmin

from .models import Course, Lesson
from .serializers import CourseSerializer, LessonSerializer


class CourseViewSet(viewsets.ModelViewSet):
    serializer_class = CourseSerializer

    def get_queryset(self):
        user = self.request.user
        queryset = Course.objects.select_related('teacher')
        if user.is_staff or user.role == 'admin':
            return queryset
        if user.role == 'teacher':
            return queryset.filter(teacher=user)
        return queryset

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdminOrTeacher(), IsTeacherOwnerOrAdmin()]
        return [permissions.IsAuthenticated()]

    def perform_create(self, serializer):
        serializer.save(teacher=self.request.user)


class LessonViewSet(viewsets.ModelViewSet):
    serializer_class = LessonSerializer

    def get_queryset(self):
        user = self.request.user
        queryset = Lesson.objects.select_related('course', 'course__teacher')
        if user.is_staff or user.role == 'admin':
            return queryset
        if user.role == 'teacher':
            return queryset.filter(course__teacher=user)
        return queryset

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdminOrTeacher(), IsTeacherOwnerOrAdmin()]
        return [permissions.IsAuthenticated()]
