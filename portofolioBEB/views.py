from rest_framework import viewsets
from django.core.mail import send_mail
from django.conf import settings
from rest_framework import viewsets, mixins
from rest_framework.permissions import AllowAny
from rest_framework.throttling import AnonRateThrottle
import threading

# Local imports
from .models import Project, Experience, Skill, Profile, ContactMessage
from .serializers import (
    ProjectSerializer, 
    ExperienceSerializer, 
    SkillSerializer, 
    ProfileSerializer, 
    ContactMessageSerializer
)


class ProjectViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Project.objects.all()
    serializer_class = ProjectSerializer


class ExperienceViewSet(viewsets.ModelViewSet):
    # Order from the most recent experience
    queryset = Experience.objects.all().order_by('-start_date') 
    serializer_class = ExperienceSerializer


class SkillViewSet(viewsets.ModelViewSet):
    queryset = Skill.objects.all()
    serializer_class = SkillSerializer


class ProfileViewSet(viewsets.ModelViewSet):
    queryset = Profile.objects.all()
    serializer_class = ProfileSerializer

class MessageThrottle(AnonRateThrottle):
    rate = '5/hour'

class ContactMessageViewSet(mixins.CreateModelMixin, viewsets.GenericViewSet):
    queryset = ContactMessage.objects.all()
    serializer_class = ContactMessageSerializer
    permission_classes = [AllowAny]
    throttle_classes = [MessageThrottle]

    # Override the default save behavior to include email notification
    def perform_create(self, serializer):
        # Save the incoming message to the database
        instance = serializer.save()

        # Prepare the email content in English
        subject = f"New Portfolio Message from: {instance.name}"
        message = (
            f"You have received a new message from your portfolio website!\n\n"
            f"Name: {instance.name}\n"
            f"Email: {instance.email}\n\n"
            f"Message:\n{instance.message}"
        )
        from_email = settings.EMAIL_HOST_USER
        recipient_list = [settings.EMAIL_HOST_USER]  # Send to your own email

        # Background function to send email without blocking the UI
        def send_email_background():
            try:
                send_mail(subject, message, from_email, recipient_list, fail_silently=False)
                print("Notification email sent successfully! ✅")
            except Exception as e:
                print(f"Failed to send email ❌: {e}")

        # Execute email sending in a separate thread (Background Process)
        email_thread = threading.Thread(target=send_email_background)
        email_thread.start()