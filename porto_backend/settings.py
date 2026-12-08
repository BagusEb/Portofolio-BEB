"""
Django settings for the porto_backend project.

All sensitive values come from environment variables: a local .env file in
development, the hosting dashboard in production. Never hardcode secrets here.

Required in production:
    SECRET_KEY, DATABASE_URL, ALLOWED_HOSTS, CORS_ALLOWED_ORIGINS
"""

import os
from pathlib import Path

import dj_database_url
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent

# No override=True: variables set by the hosting platform win over the local .env.
load_dotenv(BASE_DIR / '.env')


def env_list(name, default=''):
    """Read a comma-separated environment variable as a list."""
    return [v.strip() for v in os.environ.get(name, default).split(',') if v.strip()]


def env_bool(name, default=False):
    """Read an environment variable as a boolean ("True"/"1"/"yes")."""
    return os.environ.get(name, str(default)).strip().lower() in ('true', '1', 'yes')


# ---------------------------------------------------------------------------
# Core
# ---------------------------------------------------------------------------

SECRET_KEY = os.environ['SECRET_KEY']  # Fails fast if missing
DEBUG = env_bool('DEBUG', False)       # Safe default: off

# Example: ALLOWED_HOSTS=api.yourdomain.com,yourapp.onrender.com
ALLOWED_HOSTS = env_list('ALLOWED_HOSTS')
if DEBUG:
    ALLOWED_HOSTS += ['localhost', '127.0.0.1']


# ---------------------------------------------------------------------------
# Applications and middleware
# ---------------------------------------------------------------------------

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',

    # Third-party
    'rest_framework',
    'corsheaders',

    # Local
    'portofolioBEB',
]

# Order matters:
#   - CorsMiddleware goes first so even redirects and errors get CORS headers.
#   - WhiteNoise goes right after SecurityMiddleware.
MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'whitenoise.middleware.WhiteNoiseMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'porto_backend.urls'
WSGI_APPLICATION = 'porto_backend.wsgi.application'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]


# ---------------------------------------------------------------------------
# Database (Supabase Postgres)
# ---------------------------------------------------------------------------

# Falls back to a local SQLite file when DATABASE_URL is not set.
DATABASE_URL = os.environ.get('DATABASE_URL', f"sqlite:///{BASE_DIR / 'db.sqlite3'}")
IS_POSTGRES = DATABASE_URL.startswith(('postgres://', 'postgresql://'))

# The Supabase transaction pooler (port 6543) supports neither persistent
# connections nor server-side cursors, so both are turned off for it.
USING_TX_POOLER = IS_POSTGRES and ':6543' in DATABASE_URL

DATABASES = {
    'default': dj_database_url.parse(
        DATABASE_URL,
        conn_max_age=0 if USING_TX_POOLER else 600,
        ssl_require=IS_POSTGRES,  # Supabase requires SSL
    ),
}

if USING_TX_POOLER:
    DATABASES['default']['DISABLE_SERVER_SIDE_CURSORS'] = True

# Optional secondary database, registered only when LOCAL_DATABASE_URL is set.
# Migrations still run on "default" unless you pass --database=local.
if os.environ.get('LOCAL_DATABASE_URL'):
    DATABASES['local'] = dj_database_url.parse(
        os.environ['LOCAL_DATABASE_URL'],
        conn_max_age=600,
    )

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'


# ---------------------------------------------------------------------------
# Authentication
# ---------------------------------------------------------------------------

AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator'},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]


# ---------------------------------------------------------------------------
# Internationalization
# ---------------------------------------------------------------------------

LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'Asia/Jakarta'
USE_I18N = True
USE_TZ = True


# ---------------------------------------------------------------------------
# Static and media files
# ---------------------------------------------------------------------------

STATIC_URL = 'static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'  # Output of `collectstatic`

STORAGES = {
    'default': {
        'BACKEND': 'django.core.files.storage.FileSystemStorage',
    },
    'staticfiles': {
        'BACKEND': 'whitenoise.storage.CompressedManifestStaticFilesStorage',
    },
}

# NOTE: Most hosts (Render, Railway, Fly.io) have an ephemeral disk, so files
# uploaded to MEDIA_ROOT are lost on every redeploy. WhiteNoise also does not
# serve media. For user uploads in production, use external storage such as
# Supabase Storage.
MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'


# ---------------------------------------------------------------------------
# CORS and CSRF
# ---------------------------------------------------------------------------

# Production example: CORS_ALLOWED_ORIGINS=https://your-portfolio.vercel.app
# The localhost default applies only in DEBUG, so production never allows it by accident.
CORS_ALLOWED_ORIGINS = env_list(
    'CORS_ALLOWED_ORIGINS',
    'http://localhost:5173,http://127.0.0.1:5173' if DEBUG else '',
)

# Production example:
# CSRF_TRUSTED_ORIGINS=https://api.yourdomain.com,https://your-portfolio.vercel.app
CSRF_TRUSTED_ORIGINS = env_list('CSRF_TRUSTED_ORIGINS')


# ---------------------------------------------------------------------------
# Email (Gmail SMTP)
# ---------------------------------------------------------------------------

EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'
EMAIL_HOST = 'smtp.gmail.com'
EMAIL_PORT = 587
EMAIL_USE_TLS = True
EMAIL_TIMEOUT = 10  # Seconds; stops a blocked SMTP port from hanging the worker
EMAIL_HOST_USER = os.environ.get('EMAIL_HOST_USER')
EMAIL_HOST_PASSWORD = os.environ.get('EMAIL_HOST_PASSWORD')  # Use a Gmail App Password
DEFAULT_FROM_EMAIL = EMAIL_HOST_USER


# ---------------------------------------------------------------------------
# Django REST Framework
# ---------------------------------------------------------------------------

REST_FRAMEWORK = {
    # Anonymous users can read; writes require login. Public write endpoints
    # (e.g. the contact form) must set permission_classes = [AllowAny].
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticatedOrReadOnly',
    ],
    # Rate limiting against spam and abuse.
    # ScopedRateThrottle only applies to views that define `throttle_scope`,
    # e.g. throttle_scope = 'contact' on the contact view.
    'DEFAULT_THROTTLE_CLASSES': [
        'rest_framework.throttling.AnonRateThrottle',
        'rest_framework.throttling.ScopedRateThrottle',
    ],
    'DEFAULT_THROTTLE_RATES': {
        'anon': '100/hour',
        'contact': '5/hour',
    },
}

# JSON only in production (no browsable API).
if not DEBUG:
    REST_FRAMEWORK['DEFAULT_RENDERER_CLASSES'] = [
        'rest_framework.renderers.JSONRenderer',
    ]


# ---------------------------------------------------------------------------
# Security (production only)
# ---------------------------------------------------------------------------

if not DEBUG:
    # Hosts like Render/Railway sit behind a proxy. Without this header
    # setting, SSL redirects can loop forever.
    SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')

    # Set SECURE_SSL_REDIRECT=False only to test locally with DEBUG=False.
    SECURE_SSL_REDIRECT = env_bool('SECURE_SSL_REDIRECT', True)

    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True

    # HSTS: start small (1 hour). Once everything works for a few days, raise it
    # via the env var (e.g. 31536000 = 1 year). Browsers cannot be told to
    # "forget" HSTS, so avoid INCLUDE_SUBDOMAINS/PRELOAD unless you are sure.
    SECURE_HSTS_SECONDS = int(os.environ.get('SECURE_HSTS_SECONDS', '3600'))
    SECURE_HSTS_INCLUDE_SUBDOMAINS = False
    SECURE_HSTS_PRELOAD = False

    SECURE_CONTENT_TYPE_NOSNIFF = True
    X_FRAME_OPTIONS = 'DENY'


# ---------------------------------------------------------------------------
# Logging
# ---------------------------------------------------------------------------

# Send logs to the console so they show up in the hosting dashboard.
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'handlers': {
        'console': {'class': 'logging.StreamHandler'},
    },
    'root': {
        'handlers': ['console'],
        'level': 'INFO',
    },
}