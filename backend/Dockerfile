FROM python:3.12-slim

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PYTHONPATH=/app/backend:/app/ai-engine \
    SQLITE_DB_PATH=/app/data/firaza_orders.db \
    CHROMA_PERSIST_DIR=/app/ai-engine/models/chroma_db

RUN apt-get update && \
    apt-get install -y --no-install-recommends curl build-essential && \
    rm -rf /var/lib/apt/lists/*

# Install CPU-only PyTorch terlebih dahulu agar image Docker tidak mengunduh wheel CUDA (~2 GB+)
COPY backend/requirements.txt /app/backend/requirements.txt
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir torch --index-url https://download.pytorch.org/whl/cpu && \
    pip install --no-cache-dir -r /app/backend/requirements.txt

COPY backend /app/backend
COPY ai-engine /app/ai-engine

RUN mkdir -p /app/data /app/ai-engine/models/chroma_db

WORKDIR /app/backend
EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=10s --start-period=25s --retries=3 \
  CMD curl -fsS http://localhost:8000/health || exit 1

CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
