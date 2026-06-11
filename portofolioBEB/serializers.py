from rest_framework import serializers
from .models import Project, Experience, Skill,Profile, ExperienceImage, ProjectImage, ContactMessage

# 1. Buat serializer untuk gambar proyek
class ProjectImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectImage
        fields = ['id', 'image_url']

# 2. Update serializer Project yang lama
class ProjectSerializer(serializers.ModelSerializer):
    images = ProjectImageSerializer(many=True, read_only=True) # Tambahkan baris ini

    class Meta:
        model = Project
        fields = '__all__'
# 1. Buat serializer untuk gambarnya dulu
class ExperienceImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExperienceImage
        fields = ['id', 'image_url']

# 2. Update serializer Experience yang lama jadi begini
class ExperienceSerializer(serializers.ModelSerializer):
    # 'images' diambil dari related_name di models.py tadi
    images = ExperienceImageSerializer(many=True, read_only=True) 

    class Meta:
        model = Experience
        fields = '__all__'

class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = '__all__'

class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profile
        fields = '__all__'

class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = '__all__'