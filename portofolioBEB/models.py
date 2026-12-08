from django.db import models

class Project(models.Model):
    title = models.CharField(max_length=200)
    summary = models.TextField(help_text="Ringkasan singkat untuk Card di halaman depan", blank=True, null=True)
    description = models.TextField()
    software_stack = models.CharField(max_length=200, blank=True, null=True, help_text="Contoh: Django, React, dll")
    hardware_stack = models.CharField(max_length=200, blank=True, null=True, help_text="Contoh: Raspberry Pi, ESP32, dll")
    image_url = models.URLField(blank=True, null=True, help_text="Link gambar preview proyek")
    github_link = models.URLField(blank=True, null=True)
    doc_link = models.URLField(blank=True, null=True, help_text="Link menuju dokumen atau presentasi")
    demo_link = models.URLField(blank=True, null=True, help_text="Link menuju live demo proyek")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title
    
class ProjectImage(models.Model):
    project = models.ForeignKey(Project, related_name='images', on_delete=models.CASCADE)
    image_url = models.URLField(help_text="Link URL gambar dokumentasi proyek")

    def __str__(self):
        return f"Gambar untuk {self.project.title}"

# --- TAMBAHKAN KODE DI BAWAH INI ---

class Experience(models.Model):
    role = models.CharField(max_length=100)
    company = models.CharField(max_length=100)
    start_date = models.CharField(max_length=50)
    end_date = models.CharField(max_length=50, blank=True, null=True)
    logo_url = models.URLField(max_length=500, blank=True, default='')
    
    # --- TAMBAHKAN BARIS INI UNTUK SHORT DESCRIPTION ---
    summary = models.TextField(help_text="Ringkasan singkat untuk Card di halaman depan", blank=True, null=True)
    
    description = models.TextField(help_text="Penjelasan detail dan lengkap untuk halaman klik")

    def __str__(self):
        return f"{self.role} at {self.company}"

class Skill(models.Model):
    name = models.CharField(max_length=100, help_text="Contoh: PostgreSQL, AutoCAD, ZKTeco")
    category = models.CharField(max_length=100, help_text="Contoh: Software, Hardware, Tools")

    def __str__(self):
        return self.name
    

# Tambahkan di bagian paling bawah
class Profile(models.Model):
    name = models.CharField(max_length=100, default="Bagas")
    tagline = models.TextField(help_text="Teks singkat di halaman Home (Hero)")
    about_me = models.TextField(help_text="Teks panjang untuk halaman About Me")
    email = models.EmailField(help_text="Email untuk tombol Contact")
    profile_picture_url = models.URLField(blank=True, null=True, help_text="Link URL foto profil kamu (background transparan lebih bagus)")
    cv_file = models.FileField(upload_to='cvs/', blank=True, null=True, help_text="Upload file PDF CV kamu di sini")

    def __str__(self):
        return f"Profil Utama: {self.name}"
    
class ExperienceImage(models.Model):
    # Menyambungkan gambar ke pengalaman tertentu (Relasi One-to-Many)
    experience = models.ForeignKey(Experience, related_name='images', on_delete=models.CASCADE)
    image_url = models.URLField(help_text="Link URL gambar dokumentasi pengalaman")

    def __str__(self):
        return f"Gambar untuk {self.experience.role}"
    
class ContactMessage(models.Model):
    name = models.CharField(max_length=100)
    email = models.EmailField()
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True) # Otomatis mencatat waktu pesan dikirim

    def __str__(self):
        return f"Pesan dari {self.name} - {self.email}"