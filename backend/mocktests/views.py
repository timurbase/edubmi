from django.db import transaction
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from prediction.services import analyze_attempt
from results.models import StudentAnswer, TestAttempt
from results.serializers import TestAttemptSerializer
from users.permissions import IsAdminOrTeacher, IsTeacherOwnerOrAdmin

from .models import AnswerOption, MockTest
from .serializers import MockTestSerializer, PublicQuestionSerializer


class MockTestViewSet(viewsets.ModelViewSet):
    serializer_class = MockTestSerializer

    def get_queryset(self):
        user = self.request.user
        queryset = MockTest.objects.select_related('lesson', 'lesson__course', 'lesson__course__teacher', 'created_by')
        if user.is_staff or user.role == 'admin':
            return queryset
        if user.role == 'teacher':
            return queryset.filter(created_by=user)
        return queryset.filter(is_active=True)

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdminOrTeacher(), IsTeacherOwnerOrAdmin()]
        return [permissions.IsAuthenticated()]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    @action(detail=True, methods=['get'])
    def questions(self, request, pk=None):
        mock_test = self.get_object()
        queryset = mock_test.questions.prefetch_related('options')
        serializer = PublicQuestionSerializer(queryset, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def submit(self, request, pk=None):
        mock_test = self.get_object()
        if request.user.role != 'student':
            return Response({'detail': 'Testni faqat talaba topshirishi mumkin.'}, status=status.HTTP_403_FORBIDDEN)

        submitted_answers = request.data.get('answers', [])
        selected_by_question = {
            int(item.get('question')): item.get('selected_option')
            for item in submitted_answers
            if item.get('question') is not None
        }

        questions = list(mock_test.questions.prefetch_related('options'))
        total_score = sum(question.points for question in questions)
        score = 0
        correct_count = 0

        with transaction.atomic():
            attempt = TestAttempt.objects.create(
                student=request.user,
                mock_test=mock_test,
                total_score=total_score,
            )

            for question in questions:
                selected_option_id = selected_by_question.get(question.id)
                selected_option = None
                is_correct = False
                if selected_option_id:
                    selected_option = AnswerOption.objects.filter(id=selected_option_id, question=question).first()
                    is_correct = bool(selected_option and selected_option.is_correct)

                if is_correct:
                    score += question.points
                    correct_count += 1

                StudentAnswer.objects.create(
                    attempt=attempt,
                    question=question,
                    selected_option=selected_option,
                    is_correct=is_correct,
                )

            attempt.score = score
            attempt.correct_count = correct_count
            attempt.wrong_count = max(len(questions) - correct_count, 0)
            attempt.percentage = round((score / total_score) * 100, 2) if total_score else 0
            attempt.save()
            analyze_attempt(attempt)

        return Response(TestAttemptSerializer(attempt).data, status=status.HTTP_201_CREATED)
