from django.contrib import admin
from .models import User, Quiz, Question, Option, Attempt, AttemptAnswer
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

@admin.register(User)
class UserAdmin(BaseUserAdmin):
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Profile', {'fields': ('domain','subdomains')}),
    )

admin.site.register(Quiz)
admin.site.register(Question)
admin.site.register(Option)
admin.site.register(Attempt)
admin.site.register(AttemptAnswer)
