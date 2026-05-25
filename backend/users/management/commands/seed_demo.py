from django.core.management.base import BaseCommand

from courses.models import Course, Lesson
from materials.models import Material
from mocktests.models import AnswerOption, MockTest, Question
from users.models import User

READING_PASSAGE = (
    "The Amazon rainforest, often referred to as the 'lungs of the Earth,' produces roughly 20 percent "
    "of the world's oxygen. It covers over 5.5 million square kilometres, spanning across nine countries. "
    "Scientists warn that ongoing deforestation is not only threatening biodiversity but may also accelerate "
    "global climate change. In the last 50 years, more than 17% of the Amazon has been destroyed, primarily "
    "for agriculture and cattle ranching. Conservation efforts have been launched by governments and "
    "environmental organisations worldwide, but experts agree that stronger international cooperation is urgently needed."
)

LISTENING_CONTEXT = (
    "[Listening Task -- Audio Transcript]\n\n"
    "You will hear a university lecturer talking about time management strategies for students. "
    "Listen carefully and answer the following questions.\n\n"
    "Lecturer: 'Good morning everyone. Today I want to discuss some key strategies that successful "
    "students use to manage their time effectively. The first and perhaps most important strategy is "
    "to prioritise tasks -- not just by deadline, but by impact. The Eisenhower Matrix, for example, "
    "divides tasks into four quadrants based on urgency and importance...'\n"
)


class Command(BaseCommand):
    help = 'Create demo users, lessons and a full IELTS-style mock test for EduMock AI.'

    def handle(self, *args, **options):
        teacher = self.ensure_user('teacher_demo', 'teacher', 'Teacher', 'Demo')
        student = self.ensure_user('student_demo', 'student', 'Student', 'Demo')  # noqa: F841

        course, _ = Course.objects.get_or_create(
            title='English CEFR',
            teacher=teacher,
            defaults={'description': 'CEFR formatidagi mock testlar uchun demo kurs.'},
        )
        lesson, _ = Lesson.objects.get_or_create(
            course=course,
            title='Grammar and Reading',
            defaults={'description': "Grammar va reading mavzulari bo'yicha demo dars.", 'order': 1},
        )
        Material.objects.get_or_create(
            lesson=lesson,
            title='Present Simple qisqa konspekt',
            defaults={
                'content': 'Present Simple odatiy ish-harakatlar va takrorlanuvchi holatlar uchun ishlatiladi.',
            },
        )
        mock_test, _ = MockTest.objects.get_or_create(
            lesson=lesson,
            title='IELTS Academic Mock Test 1',
            created_by=teacher,
            defaults={
                'description': "Real IELTS Academic formatiga o'xshash to'liq mock test: Grammar, Vocabulary, Reading va Listening bo'limlari bilan.",
                'duration_minutes': 45,
            },
        )

        if not mock_test.questions.exists():
            order = 1

            # ── GRAMMAR SECTION (MCQ) ──────────────────────────────────────
            grammar_qs = [
                ('Choose the correct form: She ___ to school every day.',
                 'goes', ['go', 'going', 'gone']),
                ('Select the correct sentence.',
                 'He has been working here since 2020.',
                 ['He has worked here since 2020 ago.', 'He is working here since 2020.', 'He works here since 2020.']),
                ('Choose the correct tense: By the time we arrived, the film ___.',
                 'had already started',
                 ['already started', 'has already started', 'is already starting']),
                ('Which word correctly completes the sentence: The manager asked ___ we were ready.',
                 'whether',
                 ['that', 'what', 'if not']),
            ]
            for text, correct, wrong in grammar_qs:
                self.create_mcq(mock_test, 'grammar', text, correct, wrong, order)
                order += 1

            # ── VOCABULARY SECTION (MCQ + True/False) ─────────────────────
            vocab_qs = [
                ('Choose the synonym of "important".',
                 'essential', ['empty', 'minor', 'silent']),
                ('Choose the antonym of "expand".',
                 'contract', ['grow', 'increase', 'widen']),
                ('Which word best completes the sentence: The new regulation will ___ all businesses.',
                 'affect', ['effect', 'infect', 'reflect']),
            ]
            for text, correct, wrong in vocab_qs:
                self.create_mcq(mock_test, 'vocabulary', text, correct, wrong, order)
                order += 1

            # Vocabulary True/False
            tf_qs = [
                ('"Benevolent" means wishing to do good.',
                 'True', ['False', 'Not Given']),
                ('"Ambiguous" always means dishonest.',
                 'False', ['True', 'Not Given']),
                ('"Eloquent" describes someone who speaks clearly and persuasively.',
                 'True', ['False', 'Not Given']),
            ]
            for text, correct, wrong in tf_qs:
                self.create_mcq(mock_test, 'vocabulary', text, correct, wrong, order, qtype='true_false')
                order += 1

            # ── READING SECTION (passage-based MCQ + T/F) ─────────────────
            reading_qs = [
                ('According to the passage, what percentage of the world\'s oxygen does the Amazon produce?',
                 '20 percent', ['10 percent', '30 percent', '50 percent']),
                ('How many countries does the Amazon rainforest span?',
                 'Nine', ['Five', 'Seven', 'Twelve']),
                ('What is the PRIMARY cause of Amazon deforestation mentioned in the passage?',
                 'Agriculture and cattle ranching',
                 ['Mining operations', 'Urban development', 'Wildfires']),
            ]
            for text, correct, wrong in reading_qs:
                self.create_mcq(mock_test, 'reading', text, correct, wrong, order, passage=READING_PASSAGE)
                order += 1

            reading_tf = [
                ('The Amazon is described as the "heart of the Earth" in the passage.',
                 'False', ['True', 'Not Given']),
                ('Governments worldwide have launched conservation efforts for the Amazon.',
                 'True', ['False', 'Not Given']),
                ('The passage states that deforestation has been completely stopped.',
                 'False', ['True', 'Not Given']),
            ]
            for text, correct, wrong in reading_tf:
                self.create_mcq(mock_test, 'reading', text, correct, wrong, order,
                                qtype='true_false', passage=READING_PASSAGE)
                order += 1

            # ── LISTENING SECTION (MCQ + T/F) ─────────────────────────────
            listening_qs = [
                ('According to the lecturer, what should students use to prioritise tasks?',
                 'The Eisenhower Matrix',
                 ['The Pomodoro Technique', 'A daily diary', 'A colour-coded calendar']),
                ('The lecturer says tasks should be prioritised by deadline and by ___.',
                 'impact', ['difficulty', 'subject', 'length']),
                ('What is the main topic of the lecture?',
                 'Time management strategies for students',
                 ['Study skills for exams', 'University course selection', 'Research methods']),
            ]
            for text, correct, wrong in listening_qs:
                self.create_mcq(mock_test, 'listening', text, correct, wrong, order,
                                passage=LISTENING_CONTEXT)
                order += 1

            listening_tf = [
                ('The lecturer mentions that the Eisenhower Matrix divides tasks into four quadrants.',
                 'True', ['False', 'Not Given']),
                ('The lecture is being given in the evening.',
                 'Not Given', ['True', 'False']),
            ]
            for text, correct, wrong in listening_tf:
                self.create_mcq(mock_test, 'listening', text, correct, wrong, order,
                                qtype='true_false', passage=LISTENING_CONTEXT)
                order += 1

        self.stdout.write(self.style.SUCCESS('Demo data ready.'))
        self.stdout.write('teacher_demo / demo12345')
        self.stdout.write('student_demo / demo12345')

    def ensure_user(self, username, role, first_name, last_name):
        user, created = User.objects.get_or_create(
            username=username,
            defaults={
                'email': f'{username}@example.com',
                'role': role,
                'first_name': first_name,
                'last_name': last_name,
            },
        )
        if created or not user.check_password('demo12345'):
            user.set_password('demo12345')
            user.role = role
            user.save()
        return user

    def create_mcq(self, mock_test, topic, text, correct, wrong, order, qtype='mcq', passage=''):
        question = Question.objects.create(
            mock_test=mock_test,
            topic=topic,
            question_type=qtype,
            text=text,
            passage=passage,
            points=1,
            order=order,
        )
        AnswerOption.objects.create(question=question, text=correct, is_correct=True)
        for item in wrong:
            AnswerOption.objects.create(question=question, text=item, is_correct=False)
