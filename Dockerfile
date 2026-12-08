FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

# Install dependencies first so Docker can cache this layer
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Collect static files at build time (dummy values are only for this step)
RUN SECRET_KEY=build-only DEBUG=False python manage.py collectstatic --noinput

EXPOSE 8000

# Migrations are NOT run here: run `python manage.py migrate` from your own
# machine when models change. This keeps wake-ups after sleep fast.
CMD ["sh", "-c", "gunicorn porto_backend.wsgi:application --bind 0.0.0.0:${PORT:-8000} --workers 2 --timeout 60"]