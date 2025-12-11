# backend/core/serializers.py
from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Quiz, Question, Option, Attempt, AttemptAnswer

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True)
    class Meta:
        model = User
        fields = ('id','username','email','password','domain','first_name','last_name')  # add/remove fields you use

    def create(self, validated_data):
        password = validated_data.pop('password', None)
        user = self.Meta.model(**validated_data)
        if password:
            user.set_password(password)
        user.save()
        return user

class OptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Option
        fields = ('id','text','is_correct')

class QuestionSerializer(serializers.ModelSerializer):
    options = OptionSerializer(many=True, read_only=True)
    class Meta:
        model = Question
        fields = ('id','text','qtype','marks','options')

class QuizSerializer(serializers.ModelSerializer):
    questions = QuestionSerializer(many=True, read_only=True)
    class Meta:
        model = Quiz
        fields = ('id','title','description','category','is_public','created_at','questions')

class AttemptAnswerSerializer(serializers.ModelSerializer):
    class Meta:
        model = AttemptAnswer
        fields = ('id','question','selected_options','is_correct')

class AttemptSerializer(serializers.ModelSerializer):
    answers = AttemptAnswerSerializer(many=True, read_only=True)
    class Meta:
        model = Attempt
        fields = ('id','user','quiz','in_progress','current_question_index','score','created_at','completed_at','answers')
