from django.db.models import Avg, Count
from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from courses.models import Course, Lesson
from mocktests.models import MockTest
from prediction.services import analyze_attempt
from prediction.serializers import PredictionResultSerializer
from users.models import User

from .models import StudentAnswer, TestAttempt
from .serializers import TestAttemptSerializer


class TestAttemptViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = TestAttemptSerializer

    def get_queryset(self):
        user = self.request.user
        queryset = TestAttempt.objects.select_related('student', 'mock_test').prefetch_related(
            'answers', 'answers__question', 'answers__question__options'
        )
        if user.is_staff or user.role == 'admin':
            return queryset
        if user.role == 'teacher':
            return queryset.filter(mock_test__created_by=user)
        return queryset.filter(student=user)

    @action(detail=True, methods=['get'])
    def prediction(self, request, pk=None):
        attempt = self.get_object()
        prediction = getattr(attempt, 'prediction', None) or analyze_attempt(attempt)
        return Response(PredictionResultSerializer(prediction).data)


class DashboardStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        attempts = TestAttempt.objects.all()
        tests = MockTest.objects.all()
        lessons = Lesson.objects.all()

        if user.role == 'teacher' and not user.is_staff:
            tests = tests.filter(created_by=user)
            lessons = lessons.filter(course__teacher=user)
            attempts = attempts.filter(mock_test__created_by=user)
        elif user.role == 'student':
            attempts = attempts.filter(student=user)

        level_distribution = {}
        for attempt in attempts.select_related('prediction'):
            prediction = getattr(attempt, 'prediction', None)
            if prediction:
                level_distribution[prediction.predicted_level] = level_distribution.get(prediction.predicted_level, 0) + 1

        last_results = TestAttemptSerializer(attempts[:5], many=True).data
        weak_topics = list(
            StudentAnswer.objects.filter(attempt__in=attempts, is_correct=False)
            .values('question__topic')
            .annotate(wrong_count=Count('id'))
            .order_by('-wrong_count')[:5]
        )
        return Response({
            'total_users': User.objects.count() if user.is_staff or user.role == 'admin' else None,
            'total_courses': Course.objects.count() if user.role != 'student' else None,
            'total_lessons': lessons.count(),
            'total_tests': tests.count(),
            'total_attempts': attempts.count(),
            'average_percentage': attempts.aggregate(value=Avg('percentage'))['value'] or 0,
            'level_distribution': level_distribution,
            'last_results': last_results,
            'attempts_by_test': list(
                attempts.values('mock_test__title').annotate(count=Count('id')).order_by('-count')[:5]
            ),
            'weak_topics': [
                {'topic': item['question__topic'] or 'Umumiy', 'wrong_count': item['wrong_count']}
                for item in weak_topics
            ],
        })
