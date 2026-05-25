from django.conf import settings
from django.db import models


class MockTest(models.Model):
    lesson = models.ForeignKey('courses.Lesson', on_delete=models.CASCADE, related_name='tests')
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='created_tests')
    duration_minutes = models.PositiveIntegerField(default=30)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title


class Question(models.Model):
    QUESTION_TYPES = [
        ('mcq', 'Multiple Choice'),
        ('true_false', 'True / False / Not Given'),
        ('fill_blank', 'Fill in the Blank'),
        ('short_answer', 'Short Answer'),
    ]

    mock_test = models.ForeignKey(MockTest, on_delete=models.CASCADE, related_name='questions')
    topic = models.CharField(max_length=120, blank=True)
    question_type = models.CharField(max_length=20, choices=QUESTION_TYPES, default='mcq')
    text = models.TextField()
    passage = models.TextField(blank=True, help_text='Reading passage or listening context shown above the question.')
    points = models.PositiveIntegerField(default=1)
    order = models.PositiveIntegerField(default=1)

    class Meta:
        ordering = ['mock_test', 'order', 'id']

    def __str__(self):
        return self.text[:80]


class AnswerOption(models.Model):
    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name='options')
    text = models.CharField(max_length=500)
    is_correct = models.BooleanField(default=False)

    def __str__(self):
        return self.text[:80]

# Create your models here.
