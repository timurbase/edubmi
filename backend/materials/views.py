from rest_framework import permissions, viewsets

from users.permissions import IsAdminOrTeacher, IsTeacherOwnerOrAdmin

from .models import Material
from .serializers import MaterialSerializer


class MaterialViewSet(viewsets.ModelViewSet):
    serializer_class = MaterialSerializer

    def get_queryset(self):
        user = self.request.user
        queryset = Material.objects.select_related('lesson', 'lesson__course', 'lesson__course__teacher')
        if user.is_staff or user.role == 'admin':
            return queryset
        if user.role == 'teacher':
            return queryset.filter(lesson__course__teacher=user)
        return queryset

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdminOrTeacher(), IsTeacherOwnerOrAdmin()]
        return [permissions.IsAuthenticated()]
