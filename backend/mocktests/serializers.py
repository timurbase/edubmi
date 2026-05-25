from rest_framework import serializers

from .models import AnswerOption, MockTest, Question


class AnswerOptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = AnswerOption
        fields = ('id', 'text', 'is_correct')


class PublicAnswerOptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = AnswerOption
        fields = ('id', 'text')


class QuestionSerializer(serializers.ModelSerializer):
    options = AnswerOptionSerializer(many=True)

    class Meta:
        model = Question
        fields = ('id', 'mock_test', 'topic', 'question_type', 'text', 'passage', 'points', 'order', 'options')
        read_only_fields = ('mock_test',)

    def create(self, validated_data):
        options_data = validated_data.pop('options', [])
        question = Question.objects.create(**validated_data)
        for option_data in options_data:
            AnswerOption.objects.create(question=question, **option_data)
        return question


class PublicQuestionSerializer(serializers.ModelSerializer):
    options = PublicAnswerOptionSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = ('id', 'topic', 'question_type', 'text', 'passage', 'points', 'order', 'options')


class MockTestSerializer(serializers.ModelSerializer):
    questions = QuestionSerializer(many=True, required=False)
    lesson_title = serializers.CharField(source='lesson.title', read_only=True)
    question_count = serializers.IntegerField(source='questions.count', read_only=True)

    class Meta:
        model = MockTest
        fields = (
            'id', 'lesson', 'lesson_title', 'title', 'description', 'created_by',
            'duration_minutes', 'is_active', 'created_at', 'question_count', 'questions',
        )
        read_only_fields = ('created_by', 'created_at')

    def validate_lesson(self, lesson):
        request = self.context.get('request')
        user = getattr(request, 'user', None)
        if user and user.is_authenticated and not user.is_staff and user.role != 'admin' and lesson.course.teacher != user:
            raise serializers.ValidationError("Faqat o'zingizga tegishli darsga test qo'sha olasiz.")
        return lesson

    def validate_questions(self, questions):
        for question in questions:
            options = question.get('options', [])
            if len(options) < 2:
                raise serializers.ValidationError("Har bir savolda kamida 2 ta javob varianti bo'lishi kerak.")
            if sum(1 for option in options if option.get('is_correct')) != 1:
                raise serializers.ValidationError("Har bir savolda aniq bitta to'g'ri javob belgilang.")
        return questions

    def create(self, validated_data):
        questions_data = validated_data.pop('questions', [])
        mock_test = MockTest.objects.create(**validated_data)
        for question_data in questions_data:
            options_data = question_data.pop('options', [])
            question = Question.objects.create(mock_test=mock_test, **question_data)
            for option_data in options_data:
                AnswerOption.objects.create(question=question, **option_data)
        return mock_test
