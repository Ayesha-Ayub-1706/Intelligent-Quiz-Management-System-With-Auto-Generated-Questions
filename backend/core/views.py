# backend/core/views.py
from rest_framework import viewsets, permissions, status, generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser

from django.contrib.auth import get_user_model
from django.utils import timezone
from django.core.files.storage import default_storage

from .models import Quiz, Question, Option, Attempt, AttemptAnswer
from .serializers import QuizSerializer, AttemptSerializer, UserSerializer

User = get_user_model()


class QuizViewSet(viewsets.ReadOnlyModelViewSet):
    """
    Public quizzes list/detail (read-only).
    """
    queryset = Quiz.objects.filter(is_public=True).order_by('-created_at')
    serializer_class = QuizSerializer
    permission_classes = [permissions.AllowAny]


class ProfileView(generics.RetrieveUpdateAPIView):
    """
    GET / PUT for the current user's profile.
    """
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def register(request):
    """
    User registration endpoint.
    Accepts JSON: { "username", "email", "password", "domain" (optional) }
    Returns 201 + user data (no password).
    """
    data = request.data
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    domain = data.get('domain', '')

    if not username or not email or not password:
        return Response({'detail': 'username, email and password are required'}, status=status.HTTP_400_BAD_REQUEST)

    # check duplicate username/email
    if User.objects.filter(username=username).exists():
        return Response({'detail': 'username taken'}, status=status.HTTP_400_BAD_REQUEST)
    if User.objects.filter(email=email).exists():
        return Response({'detail': 'email taken'}, status=status.HTTP_400_BAD_REQUEST)

    # create user (works for custom user too)
    user = User.objects.create_user(username=username, email=email, password=password)
    # if your user model has 'domain' field:
    if hasattr(user, 'domain') and domain:
        setattr(user, 'domain', domain)
        user.save()

    return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def start_attempt(request, quiz_id):
    """
    Start a new attempt for the authenticated user on quiz_id.
    """
    try:
        quiz = Quiz.objects.get(pk=quiz_id)
    except Quiz.DoesNotExist:
        return Response({'detail': 'Quiz not found'}, status=status.HTTP_404_NOT_FOUND)

    attempt = Attempt.objects.create(
        user=request.user,
        quiz=quiz,
        in_progress=True,
        current_question_index=0
    )
    return Response(AttemptSerializer(attempt).data, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def resume_attempt(request, attempt_id):
    """
    Return an attempt (only owner can access).
    """
    try:
        attempt = Attempt.objects.get(pk=attempt_id, user=request.user)
    except Attempt.DoesNotExist:
        return Response({'detail': 'Not found'}, status=status.HTTP_404_NOT_FOUND)

    return Response(AttemptSerializer(attempt).data)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def submit_answer(request, attempt_id):
    """
    Submit an answer for a question in the attempt.
    Expects JSON: { "question_id": <id>, "selected_options": [<opt_id>, ...] }
    """
    data = request.data
    try:
        attempt = Attempt.objects.get(pk=attempt_id, user=request.user)
    except Attempt.DoesNotExist:
        return Response({'detail': 'Attempt not found'}, status=status.HTTP_404_NOT_FOUND)

    if not attempt.in_progress:
        return Response({'detail': 'Attempt already finished'}, status=status.HTTP_400_BAD_REQUEST)

    qid = data.get('question_id')
    selected = data.get('selected_options', [])

    try:
        q = Question.objects.get(pk=qid, quiz=attempt.quiz)
    except Question.DoesNotExist:
        return Response({'detail': 'Question not found for this quiz'}, status=status.HTTP_404_NOT_FOUND)

    # Create answer entry
    ans = AttemptAnswer.objects.create(attempt=attempt, question=q)

    # If AttemptAnswer has a m2m 'selected_options', attach options.
    if hasattr(ans, 'selected_options'):
        opts = Option.objects.filter(id__in=selected, question=q)
        ans.selected_options.set(opts)

    # correctness check
    correct_ids = list(q.options.filter(is_correct=True).values_list('id', flat=True))
    try:
        selected_set = set(int(x) for x in selected)
    except Exception:
        selected_set = set()
    is_correct = set(correct_ids) == selected_set
    ans.is_correct = is_correct
    ans.save()

    # advance attempt
    attempt.current_question_index += 1

    total_questions = attempt.quiz.questions.count()
    if attempt.current_question_index >= total_questions:
        # compute score
        total = 0
        for a in attempt.answers.all():
            if getattr(a, 'is_correct', False):
                total += getattr(a, 'question').marks or 1
        attempt.score = total
        attempt.in_progress = False
        attempt.completed_at = timezone.now()

    attempt.save()
    return Response(AttemptSerializer(attempt).data)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def upload_notes_generate_quiz(request):
    """
    Upload a file (pdf/txt/docx) and generate (mock) a quiz.
    This is a placeholder: it saves file and creates a small sample quiz.
    """
    parser_classes = (MultiPartParser, FormParser)
    file = request.FILES.get('file')
    if not file:
        return Response({'detail': 'No file uploaded'}, status=status.HTTP_400_BAD_REQUEST)

    path = default_storage.save(f'uploads/{file.name}', file)

    quiz = Quiz.objects.create(
        title=f'Generated - {file.name}',
        description='Auto-generated (mock)',
        category='Generated',
        is_public=False,
        created_by=request.user if hasattr(request, 'user') else None
    )
    q1 = Question.objects.create(quiz=quiz, text='Auto Q1: What is 2+2?', qtype='single', marks=1)
    Option.objects.create(question=q1, text='3', is_correct=False)
    Option.objects.create(question=q1, text='4', is_correct=True)
    Option.objects.create(question=q1, text='5', is_correct=False)

    return Response({'quiz_id': quiz.id, 'message': 'Quiz generated (mock)'}, status=status.HTTP_201_CREATED)
