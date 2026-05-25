from django.contrib import admin

from .models import StudentAnswer, TestAttempt


class StudentAnswerInline(admin.TabularInline):
    model = StudentAnswer
    extra = 0
    readonly_fields = ('question', 'selected_option', 'is_correct')


@admin.register(TestAttempt)
class TestAttemptAdmin(admin.ModelAdmin):
    inlines = [StudentAnswerInline]
    list_display = ('student', 'mock_test', 'percentage', 'correct_count', 'wrong_count', 'created_at')
    list_filter = ('mock_test', 'created_at')
    search_fields = ('student__username', 'mock_test__title')

# Register your models here.
