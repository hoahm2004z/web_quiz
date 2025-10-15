# Python TTS Service

Service chuyển văn bản thành giọng nói (Text-to-Speech) sử dụng edge-tts cho ứng dụng Quiz.

## Cài đặt

### 1. Tạo môi trường ảo

```bash
python -m venv venv
```

### 2. Kích hoạt môi trường ảo

**Windows:**
```bash
venv\Scripts\activate
```

**Mac/Linux:**
```bash
source venv/bin/activate
```

### 3. Cài đặt dependencies

```bash
pip install -r requirements.txt
```

### 4. Cấu hình

Tạo file `.env` từ `.env.example`:

```bash
cp .env.example .env
```

Chỉnh sửa file `.env` theo nhu cầu.

## Chạy Service

```bash
python main.py
```

Service sẽ chạy tại `http://localhost:5000`

## API Endpoints

### 1. Health Check
```
GET /health
```

Response:
```json
{
  "success": true,
  "message": "TTS Service is running",
  "voice": "vi-VN-HoaiMyNeural"
}
```

### 2. Generate Audio
```
POST /generate
```

Request body:
```json
{
  "text": "Câu 1: Thủ đô của Việt Nam là gì?",
  "type": "question",
  "voice": "vi-VN-HoaiMyNeural",
  "rate": "+0%",
  "volume": "+0%"
}
```

Response:
```json
{
  "success": true,
  "message": "Audio generated successfully",
  "audio_url": "/audio/questions/question_abc123.mp3",
  "cached": false
}
```

### 3. List Voices
```
GET /voices
```

### 4. Serve Audio
```
GET /audio/<folder>/<filename>
```

### 5. Delete Audio
```
DELETE /delete/<folder>/<filename>
```

## Giọng đọc tiếng Việt

- `vi-VN-HoaiMyNeural` - Giọng nữ Hoài My
- `vi-VN-NamMinhNeural` - Giọng nam Nam Minh

## Cấu trúc thư mục

```
python-tts/
├── main.py                 # Entry point
├── requirements.txt        # Dependencies
├── .env                    # Environment variables
├── output/                 # Audio files
│   ├── questions/
│   └── answers/
└── README.md
```

