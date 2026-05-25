from rest_framework import serializers

from prediction.serializers import PredictionResultSerializer

from .models import StudentAnswer, TestAttempt


class StudentAnswerSerializer(serializers.ModelSerializer):
    question_text = serializers.CharField(source='question.text', read_only=True)
    selected_option_text = serializers.CharField(source='selected_option.text', read_only=True)
    options = serializers.SerializerMethodField()
    correct_option_id = serializers.SerializerMethodField()

    class Meta:
        model = StudentAnswer
        fields = (
            'id', 'question', 'question_text', 'selected_option', 
            'selected_option_text', 'is_correct', 'options', 'correct_option_id'
        )

    def get_options(self, obj):
        return [
            {'id': opt.id, 'text': opt.text, 'is_correct': opt.is_correct}
            for opt in obj.question.options.all()
        ]

    def get_correct_option_id(self, obj):
        correct_opt = obj.question.options.filter(is_correct=True).first()
        return correct_opt.id if correct_opt else None


class TestAttemptSerializer(serializers.ModelSerializer):
    mock_test_title = serializers.CharField(source='mock_test.title', read_only=True)
    student_name = serializers.CharField(source='student.get_full_name', read_only=True)
    answers = StudentAnswerSerializer(many=True, read_only=True)
    prediction = PredictionResultSerializer(read_only=True)

    class Meta:
        model = TestAttempt
        fields = (
            'id', 'student', 'student_name', 'mock_test', 'mock_test_title', 'score',
            'total_score', 'percentage', 'correct_count', 'wrong_count',
            'created_at', 'completed_at', 'answers', 'prediction',
        )
        read_only_fields = fields
