import logging
import threading

from django.conf import settings
from django.core.mail import EmailMessage
from rest_framework import mixins, viewsets
from rest_framework.permissions import AllowAny
from rest_framework.throttling import AnonRateThrottle

# Local imports
from .models import Project, Experience, Skill, Profile, ContactMessage
from .serializers import (
    ProjectSerializer,
    ExperienceSerializer,
    SkillSerializer,
    ProfileSerializer,
    ContactMessageSerializer,
)

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------
# Data portofolio: publik hanya boleh MEMBACA.
# Menambah / mengubah / menghapus lewat Django admin saja.
# ---------------------------------------------------------------
class ProjectViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Project.objects.all().order_by('-created_at')
    serializer_class = ProjectSerializer


class ExperienceViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Experience.objects.all().order_by('-start_date')
    serializer_class = ExperienceSerializer


class SkillViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Skill.objects.all()
    serializer_class = SkillSerializer


class ProfileViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Profile.objects.all()
    serializer_class = ProfileSerializer


# ---------------------------------------------------------------
# Pesan kontak: hanya bisa DIKIRIM (POST), tidak bisa dibaca / diubah / dihapus.
# ---------------------------------------------------------------
class ContactMessageThrottle(AnonRateThrottle):
    scope = 'contact'
    rate = '5/hour'  # per alamat IP


def _send_notification(name, email, body):
    """Kirim email notifikasi. Dijalankan di thread agar form tidak menunggu."""
    try:
        EmailMessage(
            subject=f'New Portfolio Message from: {name}',
            body=(
                'You have received a new message from your portfolio website!\n\n'
                f'Name: {name}\n'
                f'Email: {email}\n\n'
                f'Message:\n{body}'
            ),
            from_email=settings.EMAIL_HOST_USER,
            to=[settings.EMAIL_HOST_USER],
            reply_to=[email],  # tombol "Balas" langsung ke pengirim
        ).send(fail_silently=False)
        logger.info('Notification email sent.')
    except Exception:
        logger.exception('Failed to send notification email.')


class ContactMessageViewSet(mixins.CreateModelMixin, viewsets.GenericViewSet):
    queryset = ContactMessage.objects.all()
    serializer_class = ContactMessageSerializer
    permission_classes = [AllowAny]
    throttle_classes = [ContactMessageThrottle]

    def perform_create(self, serializer):
        instance = serializer.save()
        threading.Thread(
            target=_send_notification,
            args=(instance.name, instance.email, instance.message),
            daemon=True,
        ).start()