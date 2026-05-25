from rest_framework import serializers

from .models import PredictionResult


class PredictionResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = PredictionResult
        fields = ('id', 'attempt', 'predicted_level', 'summary', 'recommendations', 'strengths', 'weaknesses', 'learning_trend', 'ielts_band', 'created_at')
