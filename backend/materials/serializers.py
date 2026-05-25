from rest_framework import serializers

from .models import Material


class MaterialSerializer(serializers.ModelSerializer):
    lesson_title = serializers.CharField(source='lesson.title', read_only=True)

    class Meta:
        model = Material
        fields = ('id', 'lesson', 'lesson_title', 'title', 'content', 'file_url', 'created_at')
        read_only_fields = ('created_at',)

    def validate_lesson(self, lesson):
        request = self.context.get('request')
        user = getattr(request, 'user', None)
        if user and user.is_authenticated and not user.is_staff and user.role != 'admin' and lesson.course.teacher != user:
            raise serializers.ValidationError("Faqat o'zingizga tegishli darsga material qo'sha olasiz.")
        return lesson
