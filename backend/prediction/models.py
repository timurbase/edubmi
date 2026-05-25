from django.db import models


class PredictionResult(models.Model):
    attempt = models.OneToOneField('results.TestAttempt', on_delete=models.CASCADE, related_name='prediction')
    predicted_level = models.CharField(max_length=20)
    summary = models.TextField()
    recommendations = models.JSONField(default=list)
    strengths = models.JSONField(default=list)
    weaknesses = models.JSONField(default=list)
    learning_trend = models.JSONField(default=dict)
    ielts_band = models.CharField(max_length=10, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.attempt_id}: {self.predicted_level}'

# Create your models here.
