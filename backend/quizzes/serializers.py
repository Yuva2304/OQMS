from rest_framework import serializers
from .models import Quiz, Question, Option,Attempt

class OptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Option
        fields = ['id', 'text', 'is_correct']


class QuestionSerializer(serializers.ModelSerializer):
    options = OptionSerializer(many=True)

    class Meta:
        model = Question
        fields = ['id', 'text', 'options']

    def create(self, validated_data):
        options_data = validated_data.pop('options')
        question = Question.objects.create(**validated_data)
        for opt_data in options_data:
            Option.objects.create(question=question, **opt_data)
        return question

    def update(self, instance, validated_data):
        options_data = validated_data.pop('options', [])
        instance.text = validated_data.get('text', instance.text)
        instance.save()

        # Replace all options
        instance.options.all().delete()
        for opt_data in options_data:
            Option.objects.create(question=instance, **opt_data)
        return instance


class QuizSerializer(serializers.ModelSerializer):
    questions = QuestionSerializer(many=True, read_only=True)
    created_by = serializers.ReadOnlyField(source='created_by.username')
    has_attempted = serializers.SerializerMethodField()
    can_attempt = serializers.SerializerMethodField()
    last_score = serializers.SerializerMethodField()

    class Meta:
        model = Quiz
        fields = [
            'id',
            'title',
            'description',
            'duration',
            'created_by',
            'questions',
            'has_attempted',
            'can_attempt',
            'last_score',
            'created_at',
            'updated_at',
        ]

    def _get_latest_attempt(self, obj):
        request = self.context.get('request')
        if not request or not request.user or not request.user.is_authenticated:
            return None
        return Attempt.objects.filter(user=request.user, quiz=obj).order_by('-created_at').first()

    def get_has_attempted(self, obj):
        return self._get_latest_attempt(obj) is not None

    def get_can_attempt(self, obj):
        latest = self._get_latest_attempt(obj)
        if latest is None:
            return True
        return bool(latest.can_retake)

    def get_last_score(self, obj):
        latest = self._get_latest_attempt(obj)
        return latest.score if latest else None

from rest_framework import serializers
from .models import Attempt

class AttemptSerializer(serializers.ModelSerializer):
    quiz_title = serializers.CharField(source='quiz.title', read_only=True)
    quiz_id = serializers.IntegerField(source='quiz.id', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)
    user_id = serializers.IntegerField(source='user.id', read_only=True)

    class Meta:
        model = Attempt
        fields = [
            'id',
            'user_id',
            'username',
            'quiz_id',
            'quiz_title',
            'score',
            'correct_answers',
            'total_questions',
            'can_retake',
            'created_at'
        ]

