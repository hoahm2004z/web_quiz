# Python TTS Service Dockerfile
FROM python:3.12-slim

# Cài đặt dependencies hệ thống
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Đặt thư mục làm việc
WORKDIR /app

# Copy requirements
COPY requirements.txt ./

# Cài đặt Python packages
RUN pip install --no-cache-dir -r requirements.txt

# Copy source code
COPY main.py ./

# Tạo thư mục output (sẽ mount volume từ backend)
RUN mkdir -p /uploads/audio/questions /uploads/audio/answers /uploads/audio/explanations

# Set environment variables
ENV FLASK_ENV=production
ENV OUTPUT_DIR=/uploads

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:5000/health').read()"

# Start Flask app
CMD ["python", "main.py"]

