from django.contrib import admin

from .models import AnswerOption, MockTest, Question


class AnswerOptionInline(admin.TabularInline):
    model = AnswerOption
    extra = 4


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    inlines = [AnswerOptionInline]
    list_display = ('text', 'mock_test', 'topic', 'points', 'order')
    list_filter = ('mock_test', 'topic')
    search_fields = ('text',)


@admin.register(MockTest)
class MockTestAdmin(admin.ModelAdmin):
    list_display = ('title', 'lesson', 'created_by', 'duration_minutes', 'is_active', 'created_at')
    list_filter = ('is_active', 'created_at')
    search_fields = ('title', 'description')

# Register your models here.
