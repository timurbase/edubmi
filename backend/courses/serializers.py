from rest_framework import serializers

from .models import Course, Lesson


class CourseSerializer(serializers.ModelSerializer):
    teacher_name = serializers.CharField(source='teacher.get_full_name', read_only=True)

    class Meta:
        model = Course
        fields = ('id', 'title', 'description', 'teacher', 'teacher_name', 'created_at')
        read_only_fields = ('teacher', 'created_at')


class LessonSerializer(serializers.ModelSerializer):
    course_title = serializers.CharField(source='course.title', read_only=True)

    class Meta:
        model = Lesson
        fields = ('id', 'course', 'course_title', 'title', 'description', 'order', 'created_at')
        read_only_fields = ('created_at',)

    def validate_course(self, course):
        request = self.context.get('request')
        user = getattr(request, 'user', None)
        if user and user.is_authenticated and not user.is_staff and user.role != 'admin' and course.teacher != user:
            raise serializers.ValidationError("Faqat o'zingizga tegishli kursga dars qo'sha olasiz.")
        return course
