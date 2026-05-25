from django.contrib import admin

from .models import PredictionResult


@admin.register(PredictionResult)
class PredictionResultAdmin(admin.ModelAdmin):
    list_display = ('attempt', 'predicted_level', 'created_at')
    list_filter = ('predicted_level', 'created_at')

# Register your models here.
