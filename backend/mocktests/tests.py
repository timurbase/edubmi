from rest_framework.test import APITestCase

from courses.models import Course, Lesson
from mocktests.models import MockTest
from users.models import User


class MockTestFlowTests(APITestCase):
    def setUp(self):
        self.teacher = User.objects.create_user(username='teacher', password='pass12345', role='teacher')
        self.other_teacher = User.objects.create_user(username='other_teacher', password='pass12345', role='teacher')
        self.student = User.objects.create_user(username='student', password='pass12345', role='student')
        self.course = Course.objects.create(title='English', teacher=self.teacher)
        self.other_course = Course.objects.create(title='Other', teacher=self.other_teacher)
        self.lesson = Lesson.objects.create(course=self.course, title='Grammar', order=1)
        self.other_lesson = Lesson.objects.create(course=self.other_course, title='Reading', order=1)

    def auth(self, user):
        response = self.client.post('/api/auth/login/', {'username': user.username, 'password': 'pass12345'}, format='json')
        self.client.credentials(HTTP_AUTHORIZATION='Bearer ' + response.data['access'])

    def create_test(self):
        self.auth(self.teacher)
        response = self.client.post('/api/tests/', {
            'lesson': self.lesson.id,
            'title': 'Grammar Mock',
            'duration_minutes': 20,
            'questions': [
                {
                    'topic': 'grammar',
                    'text': 'I ___ a student.',
                    'points': 1,
                    'order': 1,
                    'options': [
                        {'text': 'am', 'is_correct': True},
                        {'text': 'is', 'is_correct': False},
                    ],
                },
                {
                    'topic': 'reading',
                    'text': 'Fast means...',
                    'points': 1,
                    'order': 2,
                    'options': [
                        {'text': 'slow', 'is_correct': False},
                        {'text': 'quick', 'is_correct': True},
                    ],
                },
            ],
        }, format='json')
        self.assertEqual(response.status_code, 201)
        return response.data['id']

    def test_student_can_submit_and_get_prediction(self):
        test_id = self.create_test()
        self.auth(self.student)

        questions = self.client.get(f'/api/tests/{test_id}/questions/')
        self.assertEqual(questions.status_code, 200)

        answers = [
            {'question': item['id'], 'selected_option': item['options'][0]['id']}
            for item in questions.data
        ]
        response = self.client.post(f'/api/tests/{test_id}/submit/', {'answers': answers}, format='json')

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data['percentage'], '50.00')
        self.assertEqual(response.data['prediction']['predicted_level'], 'A2')

    def test_teacher_cannot_create_test_for_another_teacher_lesson(self):
        self.auth(self.teacher)
        response = self.client.post('/api/tests/', {
            'lesson': self.other_lesson.id,
            'title': 'Invalid Mock',
            'duration_minutes': 20,
            'questions': [],
        }, format='json')

        self.assertEqual(response.status_code, 400)

    def test_student_cannot_create_course(self):
        self.auth(self.student)
        response = self.client.post('/api/courses/', {'title': 'Student Course'}, format='json')

        self.assertEqual(response.status_code, 403)

    def test_teacher_sees_only_own_tests(self):
        test_id = self.create_test()
        MockTest.objects.create(lesson=self.other_lesson, title='Other Test', created_by=self.other_teacher)

        self.auth(self.teacher)
        response = self.client.get('/api/tests/')

        self.assertEqual(response.status_code, 200)
        self.assertEqual([item['id'] for item in response.data], [test_id])

# Create your tests here.
