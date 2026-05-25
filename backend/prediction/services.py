from collections import defaultdict

from .models import PredictionResult


def level_for_percentage(percentage):
    value = float(percentage)
    if value <= 39:
        return 'A1'
    if value <= 55:
        return 'A2'
    if value <= 70:
        return 'B1'
    if value <= 85:
        return 'B2'
    return 'C1'


def ielts_band_for_percentage(percentage):
    value = float(percentage)
    if value <= 10:
        return '2.0'
    if value <= 25:
        return '3.0'
    if value <= 39:
        return '3.5'
    if value <= 47:
        return '4.0'
    if value <= 55:
        return '4.5'
    if value <= 63:
        return '5.0'
    if value <= 70:
        return '5.5'
    if value <= 75:
        return '6.0'
    if value <= 80:
        return '6.5'
    if value <= 85:
        return '7.0'
    if value <= 90:
        return '7.5'
    if value <= 95:
        return '8.0'
    return '8.5'


def analyze_attempt(attempt):
    topic_totals = defaultdict(lambda: {'total': 0, 'correct': 0})
    for answer in attempt.answers.select_related('question'):
        topic = answer.question.topic or answer.question.mock_test.lesson.title
        topic_totals[topic]['total'] += 1
        if answer.is_correct:
            topic_totals[topic]['correct'] += 1

    strengths = []
    weaknesses = []
    for topic, data in topic_totals.items():
        percent = round((data['correct'] / data['total']) * 100, 2) if data['total'] else 0
        item = {'topic': topic, 'percentage': percent, 'correct': data['correct'], 'total': data['total']}
        if percent >= 70:
            strengths.append(item)
        else:
            weaknesses.append(item)

    # get student's previous attempts
    from results.models import TestAttempt
    previous_attempts = TestAttempt.objects.filter(
        student=attempt.student,
        completed_at__lt=attempt.completed_at
    ).order_by('completed_at')

    learning_trend = {}
    if previous_attempts.exists():
        last_attempt = previous_attempts.last()
        diff = float(attempt.percentage) - float(last_attempt.percentage)
        diff = round(diff, 2)
        if diff > 0:
            trend_str = f"Oldingi test natijasiga nisbatan o'sish: +{diff}%"
            direction = "up"
        elif diff < 0:
            trend_str = f"Oldingi test natijasiga nisbatan pasayish: {diff}%"
            direction = "down"
        else:
            trend_str = "Natija oldingi test natijasi bilan bir xil."
            direction = "stable"
        
        learning_trend = {
            'direction': direction,
            'difference': diff,
            'text': trend_str
        }
    else:
        learning_trend = {
            'direction': 'none',
            'difference': 0.0,
            'text': "Bu sizning birinchi test topshirishingiz."
        }

    level = level_for_percentage(attempt.percentage)
    ielts_band = ielts_band_for_percentage(attempt.percentage)
    weak_topics = ', '.join(item['topic'] for item in weaknesses[:3])
    if weak_topics:
        recommendations = [
            f'{weak_topics} mavzularini qayta ko‘rib chiqing.',
            'Noto‘g‘ri javob berilgan savollar bo‘yicha qisqa konspekt tuzing.',
            'Keyingi mock testdan oldin zaif mavzulardan 10-15 ta mashq bajaring.',
        ]
    else:
        recommendations = [
            'Natija barqaror, murakkabroq testlar bilan bilimni mustahkamlang.',
            'Vaqt bilan ishlash va aralash mavzuli savollarni ko‘paytiring.',
        ]

    recommendations.append(learning_trend['text'])

    summary = f"Sizning hozirgi darajangiz {level} (IELTS {ielts_band}) ga yaqin."
    if level in ['B2', 'C1']:
        summary = f'{level} (IELTS {ielts_band}) daraja olish ehtimoli yuqori.'
    elif weak_topics:
        summary = f'{level} (IELTS {ielts_band}) darajadan yuqoriga chiqish uchun {weak_topics} bo‘limlarini kuchaytirish kerak.'

    return PredictionResult.objects.update_or_create(
        attempt=attempt,
        defaults={
            'predicted_level': level,
            'ielts_band': ielts_band,
            'summary': summary,
            'recommendations': recommendations,
            'strengths': strengths,
            'weaknesses': weaknesses,
            'learning_trend': learning_trend,
        },
    )[0]
