# Image commune aux deux services Flask (prédiction et comptes)
FROM python:3.11-slim

# Bibliothèques système nécessaires à MediaPipe / OpenCV
RUN apt-get update \
 && apt-get install -y --no-install-recommends libgl1 libglib2.0-0 \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend ./backend
COPY models ./models
RUN mkdir -p /app/backend/instance

ENV HOST=0.0.0.0 PYTHONUNBUFFERED=1
RUN useradd --create-home appuser && chown -R appuser /app
USER appuser
WORKDIR /app/backend
