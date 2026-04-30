# backend/Dockerfile
# Build context must be the PROJECT ROOT (diabetes-recommender/)
# so both backend/ and model/ directories are accessible.
#
# Usage (from project root):
#   docker build -t diabetes-api -f backend/Dockerfile .

FROM python:3.11-slim

# Install curl for the docker-compose healthcheck
RUN apt-get update && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*

# Keep the same relative directory structure as the local repo so that
# app.py's relative paths (../model/model.pkl, ../model/transforms.py) work.
WORKDIR /app/backend

# Install Python dependencies first (layer cache-friendly)
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy Flask application
COPY backend/app.py .

# Copy ML model artifacts into /app/model/ (mirrors local layout)
COPY model/model.pkl     /app/model/model.pkl
COPY model/transforms.py /app/model/transforms.py

EXPOSE 5000

# 1 worker: keeps the scikit-learn pipeline in a single memory space
# (safe for a t2.micro with 1 GB RAM).
CMD ["gunicorn", "--bind", "0.0.0.0:5000", "--workers", "1", \
     "--timeout", "120", "app:app"]
