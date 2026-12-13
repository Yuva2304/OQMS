from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import action
from .models import Quiz, Question
from .serializers import QuizSerializer, QuestionSerializer
from .models import Quiz, Question, Option, Attempt


class QuizViewSet(viewsets.ModelViewSet):
    queryset = Quiz.objects.all().order_by('-created_at')
    serializer_class = QuizSerializer

    def get_permissions(self):
        if self.action in ["create", "update", "partial_update", "destroy"]:
            permission_classes = [permissions.IsAdminUser]
        else:
            permission_classes = [permissions.IsAuthenticated]
        return [permission() for permission in permission_classes]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

class QuestionViewSet(viewsets.ModelViewSet):
    serializer_class = QuestionSerializer

    def get_queryset(self):
        quiz_pk = self.kwargs.get('quiz_pk')
        return Question.objects.filter(quiz_id=quiz_pk)

    def perform_create(self, serializer):
        quiz_pk = self.kwargs.get('quiz_pk')
        quiz = Quiz.objects.get(pk=quiz_pk)
        serializer.save(quiz=quiz)


    # GET /api/quizzes/{quiz_id}/questions/
    @action(detail=True, methods=["get", "post"], url_path="questions")
    def manage_questions(self, request, pk=None):
        quiz = self.get_object()

        if request.method == "GET":
            questions = quiz.questions.all()
            serializer = QuestionSerializer(questions, many=True)
            return Response(serializer.data)

        if request.method == "POST":
            serializer = QuestionSerializer(data=request.data)
            if serializer.is_valid():
                serializer.save(quiz=quiz)
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    # PUT /api/quizzes/{quiz_id}/questions/{q_id}/
    @action(detail=True, methods=["put", "delete"], url_path="questions/(?P<question_id>[^/.]+)")
    def update_question(self, request, pk=None, question_id=None):
        quiz = self.get_object()
        try:
            question = quiz.questions.get(id=question_id)
        except Question.DoesNotExist:
            return Response({"error": "Question not found"}, status=404)

        if request.method == "PUT":
            serializer = QuestionSerializer(question, data=request.data)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response(serializer.errors, status=400)

        elif request.method == "DELETE":
            question.delete()
            return Response(status=204)

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from .models import Quiz, Question, Option, Attempt, AttemptAnswer


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def submit_quiz(request, quiz_id):
    user = request.user
    quiz = get_object_or_404(Quiz, id=quiz_id)

    latest_attempt = Attempt.objects.filter(user=user, quiz=quiz).order_by('-created_at').first()
    if latest_attempt and not latest_attempt.can_retake:
        return Response(
            {"error": "You have already completed this quiz. Contact an admin to allow a retake."},
            status=status.HTTP_403_FORBIDDEN,
        )

    data = request.data
    answers = data.get('answers', [])
    if not isinstance(answers, list):
        return Response({"error": "Invalid format. 'answers' must be a list."}, status=400)

    correct = 0
    total = quiz.questions.count() or len(answers)

    # Create the attempt first
    attempt = Attempt.objects.create(
        user=user, quiz=quiz, score=0, total_questions=total, can_retake=False
    )

    for ans in answers:
        q_id = ans.get('question')
        o_id = ans.get('selected_option')

        if not q_id or not o_id:
            continue

        question = get_object_or_404(Question, id=q_id)
        option = get_object_or_404(Option, id=o_id)
        is_correct = option.is_correct

        if is_correct:
            correct += 1

        AttemptAnswer.objects.create(
            attempt=attempt,
            question=question,
            selected_option=option,
            is_correct=is_correct
        )

    # Final score
    score = (correct / total) * 100 if total > 0 else 0
    attempt.score = score
    attempt.correct_answers = correct
    attempt.save()

    return Response({
        "message": "Quiz submitted successfully!",
        "score": score,
        "correct": correct,
        "total": total
    }, status=status.HTTP_201_CREATED)


from .models import Attempt
from .serializers import AttemptSerializer

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_attempts(request):
    try:
        attempts = Attempt.objects.filter(user=request.user).select_related('quiz').order_by('-created_at')
        serializer = AttemptSerializer(attempts, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    except Exception as e:
        print("❌ Error in user_attempts:", e)
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# quizzes/views.py
from rest_framework import generics, permissions
from .models import Attempt
from .serializers import AttemptSerializer

class UserAttemptListView(generics.ListAPIView):
    serializer_class = AttemptSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Attempt.objects.filter(user=self.request.user).order_by('-created_at')

# quizzes/views.py
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from django.db.models import Q
from django.utils.dateparse import parse_date
from rest_framework.response import Response
from .models import Attempt
from .serializers import AttemptSerializer

@api_view(['GET'])
@permission_classes([IsAdminUser])
def quiz_reports(request):
    quiz_name = request.GET.get('quiz')
    username = request.GET.get('user')
    start_date = request.GET.get('start_date')
    end_date = request.GET.get('end_date')

    attempts = Attempt.objects.select_related('user', 'quiz').all().order_by('-created_at')

    if quiz_name:
        attempts = attempts.filter(quiz__title__icontains=quiz_name)
    if username:
        attempts = attempts.filter(user__username__icontains=username)
    if start_date:
        parsed_start = parse_date(start_date)
        if parsed_start:
            attempts = attempts.filter(created_at__date__gte=parsed_start)
    if end_date:
        parsed_end = parse_date(end_date)
        if parsed_end:
            attempts = attempts.filter(created_at__date__lte=parsed_end)

    serializer = AttemptSerializer(attempts, many=True)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAdminUser])
def toggle_attempt_retake(request, attempt_id):
    attempt = get_object_or_404(Attempt, id=attempt_id)
    attempt.can_retake = not attempt.can_retake
    attempt.save()
    return Response({
        "id": attempt.id,
        "can_retake": attempt.can_retake,
        "message": "Retake enabled for student." if attempt.can_retake else "Retake disabled for student.",
    }, status=status.HTTP_200_OK)
