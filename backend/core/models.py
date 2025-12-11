from django.db import models
from django.contrib.auth.models import AbstractUser
from django.conf import settings

class User(AbstractUser):
    DOMAIN_CHOICES = [
        ('CSE','CSE'),('ECE','ECE'),('EEE','EEE'),('MECH','MECH'),
        ('CIVIL','CIVIL'),('CHEM','CHEM'),('IT','IT'),('OTHER','OTHER'),
    ]
    domain = models.CharField(max_length=50, choices=DOMAIN_CHOICES, blank=True, null=True)
    subdomains = models.JSONField(default=list, blank=True)  # e.g. ["C","Python"]
    # other profile fields you can add later: avatar, bio, streaks, xp

    def __str__(self):
        return self.username

class Quiz(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    category = models.CharField(max_length=128, default='General')
    difficulty = models.CharField(max_length=20, default='Medium')
    time_seconds = models.IntegerField(default=600)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    is_public = models.BooleanField(default=True)

    def __str__(self):
        return self.title

class Question(models.Model):
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name='questions')
    text = models.TextField()
    qtype = models.CharField(max_length=32, default='single')  # single, multiple, tf, fill
    time_seconds = models.IntegerField(default=60)
    marks = models.FloatField(default=1.0)
    explanation = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"Q:{self.id} ({self.quiz.title})"

class Option(models.Model):
    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name='options')
    text = models.CharField(max_length=1024)
    is_correct = models.BooleanField(default=False)

    def __str__(self):
        return f"Opt:{self.id} for Q:{self.question.id}"

class Attempt(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='attempts')
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE)
    started_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    score = models.FloatField(null=True, blank=True)
    current_question_index = models.IntegerField(default=0)
    in_progress = models.BooleanField(default=True)
    metadata = models.JSONField(default=dict, blank=True)

    def __str__(self):
        return f"Attempt:{self.id} by {self.user}"

class AttemptAnswer(models.Model):
    attempt = models.ForeignKey(Attempt, on_delete=models.CASCADE, related_name='answers')
    question = models.ForeignKey(Question, on_delete=models.CASCADE)
    selected_options = models.JSONField(default=list)  # option ids list or text for fill-in
    is_correct = models.BooleanField(null=True)
    answered_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Answer:{self.id} for Attempt:{self.attempt.id}"
