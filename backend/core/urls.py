# backend/core/urls.py
from django.urls import path, include
from rest_framework import routers
from .views import (
    QuizViewSet, ProfileView,
    register, start_attempt, resume_attempt,
    submit_answer, upload_notes_generate_quiz
)
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

router = routers.DefaultRouter()
router.register(r'quizzes', QuizViewSet, basename='quizzes')

urlpatterns = [
    path('', include(router.urls)),
    path('users/', register, name='user-register'),
    # user endpoints
    path('users/register/', register, name='register'),
    path('users/profile/', ProfileView.as_view(), name='profile'),
    # JWT
    path('auth/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    # attempts / quiz actions
    path('quizzes/<int:quiz_id>/start/', start_attempt, name='start_attempt'),
    path('attempts/<int:attempt_id>/', resume_attempt, name='resume_attempt'),
    path('attempts/<int:attempt_id>/answer/', submit_answer, name='submit_answer'),
    path('generate/', upload_notes_generate_quiz, name='generate_quiz'),
]
