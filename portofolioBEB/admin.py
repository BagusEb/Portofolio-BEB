from django.contrib import admin
from .models import Project, Experience, Skill, Profile, ExperienceImage, ProjectImage, ContactMessage

class ProjectImageInline(admin.TabularInline):
    model = ProjectImage
    extra = 1

# Daftarkan Project dengan gaya baru
class ProjectAdmin(admin.ModelAdmin):
    inlines = [ProjectImageInline]

admin.site.register(Project, ProjectAdmin)
class ExperienceImageInline(admin.TabularInline):
    model = ExperienceImage
    extra = 1 # Otomatis sediakan 1 baris kosong untuk tambah gambar

# Daftarkan Experience pakai desain custom
class ExperienceAdmin(admin.ModelAdmin):
    inlines = [ExperienceImageInline]
admin.site.register(Experience, ExperienceAdmin)
admin.site.register(Skill)
admin.site.register(Profile)

class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'created_at') # Biar di tabel admin tampilannya rapi
    readonly_fields = ('created_at',)

admin.site.register(ContactMessage, ContactMessageAdmin)