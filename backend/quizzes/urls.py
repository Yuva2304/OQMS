from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    QuizViewSet,
    QuestionViewSet,
    submit_quiz,
    quiz_reports,
    toggle_attempt_retake,
)
from . import views

router = DefaultRouter()
router.register(r'', QuizViewSet, basename='quiz')

question_list = QuestionViewSet.as_view({
    'post': 'create',
})
question_detail = QuestionViewSet.as_view({
    'put': 'update',
    'delete': 'destroy',
})

urlpatterns = [
    path('attempts/', views.user_attempts, name='user_attempts'),
    path('attempts/<int:attempt_id>/toggle-retake/', toggle_attempt_retake, name='toggle-retake'),
    path('reports/', quiz_reports, name='quiz-reports'),
    path('<int:quiz_pk>/questions/', question_list, name='question-list'),
    path('<int:quiz_pk>/questions/<int:pk>/', question_detail, name='question-detail'),
    path('<int:quiz_id>/submit/', submit_quiz, name='submit-quiz'),
    path('', include(router.urls)),
]
