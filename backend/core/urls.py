
from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenRefreshView
from quizzes.views import submit_quiz, user_attempts

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("users.urls")),
    path("api/quizzes/", include("quizzes.urls")),
    path("api/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path('api/quizzes/<int:quiz_id>/submit/', submit_quiz, name='submit_quiz'),
    path('api/attempts/', user_attempts, name='user_attempts'),
]
