# PROMPT CHI TIẾT: XÂY DỰNG CẤU TRÚC DỰ ÁN QUẢN LÝ CÂU HỎI TRẮC NGHIỆM

## 🎯 TỔNG QUAN DỰ ÁN

Xây dựng ứng dụng quản lý câu hỏi trắc nghiệm với các tính năng:
- **Phân quyền**: Admin (người chủ trì) và User (người dùng)
- **Chức năng Admin**: Tạo câu hỏi, thuyết trình, xem kết quả, quản lý bảng xếp hạng
- **Chức năng User**: Tham gia quiz, xem bảng xếp hạng và đáp án
- **Text-to-Speech**: Tạo âm thanh cho câu hỏi và câu trả lời bằng Python

---

## 🛠️ STACK CÔNG NGHỆ

| Thành phần | Công nghệ |
|------------|-----------|
| **Frontend** | HTML, CSS, JavaScript |
| **Backend** | Node.js, Express |
| **Authentication** | JWT (JSON Web Token) |
| **Database** | PostgreSQL |
| **TTS Service** | Python + edge_tts |

---

## 📁 CẤU TRÚC FOLDER DỰ ÁN

```
quiz-app/
│
├── backend/                          # Backend Node.js
│   ├── config/                       # Cấu hình
│   │   ├── database.js              # Kết nối PostgreSQL
│   │   ├── jwt.js                   # Cấu hình JWT
│   │   └── config.js                # Các biến môi trường
│   │
│   ├── controllers/                  # Business Logic
│   │   ├── authController.js        # Xử lý đăng nhập/đăng ký
│   │   ├── questionController.js    # Quản lý câu hỏi
│   │   ├── topicController.js       # Quản lý chủ đề
│   │   ├── quizController.js        # Xử lý quiz
│   │   └── leaderboardController.js # Quản lý bảng xếp hạng
│   │
│   ├── middleware/                   # Middleware
│   │   ├── authMiddleware.js        # Xác thực JWT
│   │   ├── roleMiddleware.js        # Phân quyền admin/user
│   │   ├── errorHandler.js          # Xử lý lỗi
│   │   └── validation.js            # Validate dữ liệu
│   │
│   ├── models/                       # Models (nếu dùng ORM như Sequelize)
│   │   ├── User.js
│   │   ├── Topic.js
│   │   ├── Question.js
│   │   ├── Answer.js
│   │   └── Leaderboard.js
│   │
│   ├── routes/                       # API Routes
│   │   ├── auth.routes.js           # /api/auth/*
│   │   ├── question.routes.js       # /api/questions/*
│   │   ├── topic.routes.js          # /api/topics/*
│   │   ├── quiz.routes.js           # /api/quiz/*
│   │   └── leaderboard.routes.js    # /api/leaderboard/*
│   │
│   ├── services/                     # Services
│   │   ├── ttsService.js            # Gọi Python TTS
│   │   ├── questionService.js       # Logic nghiệp vụ câu hỏi
│   │   └── userService.js           # Logic nghiệp vụ user
│   │
│   ├── utils/                        # Utilities
│   │   ├── passwordHash.js          # Mã hóa password
│   │   ├── tokenGenerator.js        # Tạo JWT token
│   │   └── logger.js                # Logging
│   │
│   ├── database/                     # Database scripts
│   │   ├── migrations/              # Migration files
│   │   │   ├── 001_create_users.sql
│   │   │   ├── 002_create_topics.sql
│   │   │   ├── 003_create_questions.sql
│   │   │   ├── 004_create_answers.sql
│   │   │   └── 005_create_leaderboards.sql
│   │   │
│   │   └── seeds/                   # Dữ liệu mẫu
│   │       ├── users.sql
│   │       └── topics.sql
│   │
│   ├── uploads/                      # Lưu file upload
│   │   └── audio/                   # File âm thanh TTS
│   │       ├── questions/
│   │       └── answers/
│   │
│   ├── .env                         # Biến môi trường
│   ├── .env.example                 # Mẫu biến môi trường
│   ├── package.json
│   ├── package-lock.json
│   └── server.js                    # Entry point
│
├── frontend/                         # Frontend
│   ├── assets/                      # Tài nguyên tĩnh
│   │   ├── css/                     # Stylesheets
│   │   │   ├── style.css           # CSS chính
│   │   │   ├── admin.css           # CSS cho admin
│   │   │   ├── user.css            # CSS cho user
│   │   │   └── responsive.css      # Responsive design
│   │   │
│   │   ├── js/                      # JavaScript
│   │   │   ├── app.js              # JavaScript chính
│   │   │   ├── auth.js             # Xử lý đăng nhập
│   │   │   ├── admin/              # JS cho admin
│   │   │   │   ├── createQuestion.js
│   │   │   │   ├── presentation.js
│   │   │   │   └── dashboard.js
│   │   │   │
│   │   │   ├── user/               # JS cho user
│   │   │   │   ├── quiz.js
│   │   │   │   ├── leaderboard.js
│   │   │   │   └── results.js
│   │   │   │
│   │   │   └── utils/              # Utilities
│   │   │       ├── api.js          # API calls
│   │   │       ├── storage.js      # LocalStorage
│   │   │       └── helpers.js      # Helper functions
│   │   │
│   │   ├── images/                  # Hình ảnh
│   │   │   ├── logo.png
│   │   │   └── icons/
│   │   │
│   │   └── audio/                   # Audio files (nếu cần)
│   │
│   ├── pages/                       # HTML pages
│   │   ├── index.html              # Trang chủ
│   │   ├── login.html              # Đăng nhập
│   │   ├── register.html           # Đăng ký
│   │   │
│   │   ├── admin/                   # Trang admin
│   │   │   ├── dashboard.html
│   │   │   ├── create-question.html
│   │   │   ├── manage-questions.html
│   │   │   ├── presentation.html
│   │   │   └── leaderboard.html
│   │   │
│   │   └── user/                    # Trang user
│   │       ├── home.html
│   │       ├── quiz.html
│   │       ├── leaderboard.html
│   │       └── results.html
│   │
│   └── components/                  # Reusable components (nếu cần)
│       ├── header.html
│       ├── footer.html
│       └── sidebar.html
│
├── python-tts/                       # Python TTS Service
│   ├── venv/                        # Virtual environment
│   │
│   ├── src/                         # Source code
│   │   ├── tts_generator.py        # Module tạo TTS
│   │   ├── audio_processor.py      # Xử lý audio
│   │   └── utils.py                # Utilities
│   │
│   ├── output/                      # Output audio files
│   │   ├── questions/
│   │   └── answers/
│   │
│   ├── config/                      # Cấu hình
│   │   └── tts_config.py           # Cấu hình TTS
│   │
│   ├── api/                         # API để gọi từ Node.js
│   │   └── tts_api.py              # Flask/FastAPI endpoint
│   │
│   ├── requirements.txt             # Dependencies Python
│   ├── main.py                      # Entry point
│   └── .env                         # Biến môi trường Python
│
├── docs/                             # Tài liệu
│   ├── API_DOCUMENTATION.md         # Tài liệu API
│   ├── DATABASE_SCHEMA.md           # Sơ đồ database
│   ├── USER_GUIDE.md                # Hướng dẫn sử dụng
│   └── SETUP_GUIDE.md               # Hướng dẫn cài đặt
│
├── tests/                            # Tests (tùy chọn)
│   ├── backend/
│   │   ├── auth.test.js
│   │   └── question.test.js
│   │
│   └── frontend/
│       └── ui.test.js
│
├── .gitignore                        # Git ignore
├── README.md                         # Readme dự án
└── docker-compose.yml               # Docker compose (tùy chọn)
```

---

## 🗄️ CẤU TRÚC DATABASE (PostgreSQL)

### 1. Bảng `users`
```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    role VARCHAR(10) DEFAULT 'user' CHECK (role IN ('admin', 'user')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 2. Bảng `topics`
```sql
CREATE TABLE topics (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 3. Bảng `questions`
```sql
CREATE TABLE questions (
    id SERIAL PRIMARY KEY,
    topic_id INTEGER REFERENCES topics(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    question_audio_url VARCHAR(255),
    difficulty VARCHAR(20) DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
    points INTEGER DEFAULT 10,
    time_limit INTEGER DEFAULT 30, -- giây
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 4. Bảng `answers`
```sql
CREATE TABLE answers (
    id SERIAL PRIMARY KEY,
    question_id INTEGER REFERENCES questions(id) ON DELETE CASCADE,
    answer_text TEXT NOT NULL,
    answer_audio_url VARCHAR(255),
    is_correct BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 5. Bảng `quiz_sessions`
```sql
CREATE TABLE quiz_sessions (
    id SERIAL PRIMARY KEY,
    topic_id INTEGER REFERENCES topics(id),
    admin_id INTEGER REFERENCES users(id),
    session_code VARCHAR(10) UNIQUE,
    status VARCHAR(20) DEFAULT 'waiting' CHECK (status IN ('waiting', 'active', 'completed')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    started_at TIMESTAMP,
    ended_at TIMESTAMP
);
```

### 6. Bảng `user_answers`
```sql
CREATE TABLE user_answers (
    id SERIAL PRIMARY KEY,
    session_id INTEGER REFERENCES quiz_sessions(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id),
    question_id INTEGER REFERENCES questions(id),
    answer_id INTEGER REFERENCES answers(id),
    is_correct BOOLEAN,
    time_taken INTEGER, -- giây
    points_earned INTEGER,
    answered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 7. Bảng `leaderboards`
```sql
CREATE TABLE leaderboards (
    id SERIAL PRIMARY KEY,
    session_id INTEGER REFERENCES quiz_sessions(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id),
    total_points INTEGER DEFAULT 0,
    correct_answers INTEGER DEFAULT 0,
    total_questions INTEGER DEFAULT 0,
    rank INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🔌 CÁC API ENDPOINTS

### **Authentication APIs**

#### 1. Đăng ký
```
POST /api/auth/register
Body: {
  "username": "string",
  "email": "string",
  "password": "string",
  "role": "user" // hoặc "admin"
}
Response: {
  "success": true,
  "message": "Đăng ký thành công"
}
```

#### 2. Đăng nhập
```
POST /api/auth/login
Body: {
  "username": "string",
  "password": "string"
}
Response: {
  "success": true,
  "token": "jwt_token",
  "user": {
    "id": 1,
    "username": "string",
    "role": "admin"
  }
}
```

#### 3. Xác thực token
```
GET /api/auth/verify
Headers: {
  "Authorization": "Bearer jwt_token"
}
Response: {
  "success": true,
  "user": {...}
}
```

---

### **Topic APIs**

#### 1. Lấy danh sách chủ đề
```
GET /api/topics
Response: {
  "success": true,
  "topics": [
    {
      "id": 1,
      "name": "Toán học",
      "description": "Câu hỏi về toán học"
    }
  ]
}
```

#### 2. Tạo chủ đề (Admin only)
```
POST /api/topics
Headers: {
  "Authorization": "Bearer jwt_token"
}
Body: {
  "name": "string",
  "description": "string"
}
Response: {
  "success": true,
  "topic": {...}
}
```

---

### **Question APIs**

#### 1. Tạo câu hỏi (Admin only)
```
POST /api/questions
Headers: {
  "Authorization": "Bearer jwt_token"
}
Body: {
  "topic_id": 1,
  "question_text": "string",
  "difficulty": "medium",
  "points": 10,
  "time_limit": 30,
  "answers": [
    {
      "answer_text": "string",
      "is_correct": false
    },
    {
      "answer_text": "string",
      "is_correct": true
    }
  ],
  "generate_audio": true // Tạo âm thanh TTS
}
Response: {
  "success": true,
  "question": {
    "id": 1,
    "question_audio_url": "/uploads/audio/questions/q1.mp3",
    "answers": [
      {
        "id": 1,
        "answer_audio_url": "/uploads/audio/answers/a1.mp3"
      }
    ]
  }
}
```

#### 2. Lấy câu hỏi theo chủ đề
```
GET /api/questions/topic/:topicId
Headers: {
  "Authorization": "Bearer jwt_token"
}
Response: {
  "success": true,
  "questions": [...]
}
```

#### 3. Cập nhật câu hỏi (Admin only)
```
PUT /api/questions/:id
Headers: {
  "Authorization": "Bearer jwt_token"
}
Body: {...}
```

#### 4. Xóa câu hỏi (Admin only)
```
DELETE /api/questions/:id
Headers: {
  "Authorization": "Bearer jwt_token"
}
```

---

### **Quiz Session APIs**

#### 1. Tạo phiên quiz (Admin only)
```
POST /api/quiz/create
Headers: {
  "Authorization": "Bearer jwt_token"
}
Body: {
  "topic_id": 1
}
Response: {
  "success": true,
  "session": {
    "id": 1,
    "session_code": "ABC123",
    "status": "waiting"
  }
}
```

#### 2. Bắt đầu quiz (Admin only)
```
POST /api/quiz/:sessionId/start
Headers: {
  "Authorization": "Bearer jwt_token"
}
```

#### 3. Tham gia quiz (User)
```
POST /api/quiz/join
Headers: {
  "Authorization": "Bearer jwt_token"
}
Body: {
  "session_code": "ABC123"
}
```

#### 4. Gửi câu trả lời (User)
```
POST /api/quiz/:sessionId/answer
Headers: {
  "Authorization": "Bearer jwt_token"
}
Body: {
  "question_id": 1,
  "answer_id": 2,
  "time_taken": 15
}
Response: {
  "success": true,
  "is_correct": true,
  "points_earned": 10
}
```

#### 5. Kết thúc quiz (Admin only)
```
POST /api/quiz/:sessionId/end
Headers: {
  "Authorization": "Bearer jwt_token"
}
```

---

### **Leaderboard APIs**

#### 1. Lấy bảng xếp hạng theo phiên
```
GET /api/leaderboard/session/:sessionId
Headers: {
  "Authorization": "Bearer jwt_token"
}
Response: {
  "success": true,
  "leaderboard": [
    {
      "rank": 1,
      "username": "user1",
      "total_points": 100,
      "correct_answers": 10,
      "total_questions": 12
    }
  ]
}
```

#### 2. Lấy bảng xếp hạng theo chủ đề
```
GET /api/leaderboard/topic/:topicId
Headers: {
  "Authorization": "Bearer jwt_token"
}
```

---

### **TTS APIs (Internal)**

#### 1. Tạo âm thanh từ văn bản
```
POST /api/tts/generate
Headers: {
  "Authorization": "Bearer jwt_token"
}
Body: {
  "text": "string",
  "type": "question" // hoặc "answer",
  "voice": "vi-VN-HoaiMyNeural" // Giọng tiếng Việt
}
Response: {
  "success": true,
  "audio_url": "/uploads/audio/questions/q1.mp3"
}
```

---

## 🐍 PYTHON TTS SERVICE

### File: `python-tts/main.py`
```python
import asyncio
import edge_tts
import os
from flask import Flask, request, jsonify

app = Flask(__name__)

VOICE = "vi-VN-HoaiMyNeural"  # Giọng tiếng Việt nữ
OUTPUT_DIR = "./output"

async def generate_tts(text, output_file):
    """Tạo file âm thanh từ văn bản"""
    communicate = edge_tts.Communicate(text, VOICE)
    await communicate.save(output_file)

@app.route('/generate', methods=['POST'])
def generate_audio():
    """API endpoint để tạo âm thanh"""
    data = request.json
    text = data.get('text')
    file_type = data.get('type', 'question')  # question hoặc answer
    
    if not text:
        return jsonify({"success": False, "message": "Text is required"}), 400
    
    # Tạo tên file
    filename = f"{file_type}_{hash(text)}.mp3"
    output_path = os.path.join(OUTPUT_DIR, file_type + 's', filename)
    
    # Tạo thư mục nếu chưa tồn tại
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    
    # Tạo âm thanh
    asyncio.run(generate_tts(text, output_path))
    
    return jsonify({
        "success": True,
        "audio_url": f"/audio/{file_type}s/{filename}"
    })

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
```

### File: `python-tts/requirements.txt`
```
edge-tts==6.1.9
flask==3.0.0
asyncio==3.4.3
```

---

## 🔐 CẤU HÌNH MÔI TRƯỜNG

### Backend `.env`
```env
# Server
PORT=3000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=quiz_app
DB_USER=postgres
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=24h

# Python TTS Service
TTS_SERVICE_URL=http://localhost:5000

# File Upload
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880
```

### Python TTS `.env`
```env
FLASK_PORT=5000
OUTPUT_DIR=./output
DEFAULT_VOICE=vi-VN-HoaiMyNeural
```

---

## 📝 CÁC FILE QUAN TRỌNG

### 1. `backend/server.js`
```javascript
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Import routes
const authRoutes = require('./routes/auth.routes');
const topicRoutes = require('./routes/topic.routes');
const questionRoutes = require('./routes/question.routes');
const quizRoutes = require('./routes/quiz.routes');
const leaderboardRoutes = require('./routes/leaderboard.routes');

// Import middleware
const errorHandler = require('./middleware/errorHandler');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/topics', topicRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/leaderboard', leaderboardRoutes);

// Error handling
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
    console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
```

### 2. `backend/services/ttsService.js`
```javascript
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const TTS_SERVICE_URL = process.env.TTS_SERVICE_URL || 'http://localhost:5000';

class TTSService {
    async generateAudio(text, type = 'question') {
        try {
            const response = await axios.post(`${TTS_SERVICE_URL}/generate`, {
                text: text,
                type: type
            });
            
            return response.data;
        } catch (error) {
            console.error('Lỗi khi tạo âm thanh:', error);
            throw new Error('Không thể tạo âm thanh');
        }
    }
    
    async generateQuestionAudio(questionText) {
        return await this.generateAudio(questionText, 'question');
    }
    
    async generateAnswerAudio(answerText) {
        return await this.generateAudio(answerText, 'answer');
    }
}

module.exports = new TTSService();
```

### 3. `backend/middleware/authMiddleware.js`
```javascript
const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    try {
        // Lấy token từ header
        const token = req.headers.authorization?.split(' ')[1];
        
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Không tìm thấy token xác thực'
            });
        }
        
        // Xác thực token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Token không hợp lệ'
        });
    }
};

module.exports = authMiddleware;
```

### 4. `backend/middleware/roleMiddleware.js`
```javascript
const roleMiddleware = (allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Chưa xác thực'
            });
        }
        
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Bạn không có quyền truy cập'
            });
        }
        
        next();
    };
};

module.exports = roleMiddleware;
```

### 5. `frontend/assets/js/utils/api.js`
```javascript
class API {
    constructor() {
        this.baseURL = 'http://localhost:3000/api';
        this.token = localStorage.getItem('token');
    }
    
    setToken(token) {
        this.token = token;
        localStorage.setItem('token', token);
    }
    
    getHeaders() {
        const headers = {
            'Content-Type': 'application/json'
        };
        
        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }
        
        return headers;
    }
    
    async request(endpoint, method = 'GET', data = null) {
        const options = {
            method: method,
            headers: this.getHeaders()
        };
        
        if (data) {
            options.body = JSON.stringify(data);
        }
        
        try {
            const response = await fetch(`${this.baseURL}${endpoint}`, options);
            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.message || 'Đã xảy ra lỗi');
            }
            
            return result;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }
    
    // Auth
    async login(username, password) {
        return await this.request('/auth/login', 'POST', { username, password });
    }
    
    async register(username, email, password, role = 'user') {
        return await this.request('/auth/register', 'POST', { username, email, password, role });
    }
    
    // Topics
    async getTopics() {
        return await this.request('/topics');
    }
    
    // Questions
    async createQuestion(questionData) {
        return await this.request('/questions', 'POST', questionData);
    }
    
    async getQuestionsByTopic(topicId) {
        return await this.request(`/questions/topic/${topicId}`);
    }
    
    // Quiz
    async createQuizSession(topicId) {
        return await this.request('/quiz/create', 'POST', { topic_id: topicId });
    }
    
    async joinQuiz(sessionCode) {
        return await this.request('/quiz/join', 'POST', { session_code: sessionCode });
    }
    
    async submitAnswer(sessionId, questionId, answerId, timeTaken) {
        return await this.request(`/quiz/${sessionId}/answer`, 'POST', {
            question_id: questionId,
            answer_id: answerId,
            time_taken: timeTaken
        });
    }
    
    // Leaderboard
    async getLeaderboard(sessionId) {
        return await this.request(`/leaderboard/session/${sessionId}`);
    }
}

const api = new API();
```

---

## 🚀 HƯỚNG DẪN SETUP

### 1. Cài đặt Backend (Node.js)
```bash
cd backend
npm init -y
npm install express cors dotenv pg jsonwebtoken bcrypt axios
npm install --save-dev nodemon

# Tạo file .env và cấu hình
# Khởi chạy: npm run dev
```

### 2. Cài đặt Database (PostgreSQL)
```bash
# Tạo database
createdb quiz_app

# Chạy migrations
psql -d quiz_app -f database/migrations/001_create_users.sql
psql -d quiz_app -f database/migrations/002_create_topics.sql
# ... và các file migration khác
```

### 3. Cài đặt Python TTS
```bash
cd python-tts
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Khởi chạy: python main.py
```

### 4. Cài đặt Frontend
```bash
# Có thể dùng Live Server hoặc serve
npx serve frontend
```

---

## 📊 WORKFLOW SỬ DỤNG

### Admin Flow:
1. Đăng nhập → Dashboard
2. Tạo chủ đề mới
3. Tạo câu hỏi (tự động tạo audio qua Python TTS)
4. Tạo phiên quiz → Lấy mã phiên
5. Chia sẻ mã phiên cho user
6. Bắt đầu quiz → Thuyết trình
7. Xem kết quả realtime
8. Kết thúc quiz → Xem bảng xếp hạng

### User Flow:
1. Đăng nhập → Trang chủ
2. Nhập mã phiên quiz
3. Tham gia quiz
4. Trả lời câu hỏi (nghe audio nếu có)
5. Xem điểm số realtime
6. Xem bảng xếp hạng sau khi kết thúc

---

## ✅ CHECKLIST HOÀN THÀNH

- [ ] Tạo cấu trúc folder
- [ ] Setup database PostgreSQL
- [ ] Tạo migrations và seeds
- [ ] Xây dựng backend API (Node.js + Express)
- [ ] Implement JWT authentication
- [ ] Tạo Python TTS service
- [ ] Kết nối Node.js với Python TTS
- [ ] Xây dựng frontend (HTML/CSS/JS)
- [ ] Implement admin dashboard
- [ ] Implement user quiz interface
- [ ] Tạo hệ thống leaderboard
- [ ] Test toàn bộ hệ thống
- [ ] Viết documentation

---

## 🎨 GỢI Ý THIẾT KẾ UI

### Màu sắc:
- Primary: #4F46E5 (Indigo)
- Secondary: #10B981 (Green)
- Danger: #EF4444 (Red)
- Background: #F9FAFB (Gray)

### Font:
- Heading: 'Poppins', sans-serif
- Body: 'Inter', sans-serif

### Components:
- Button: Rounded corners, shadow effects
- Cards: White background, subtle shadow
- Quiz interface: Countdown timer, progress bar
- Leaderboard: Animated rankings

---

## 📞 HỖ TRỢ & MỞ RỘNG

### Tính năng có thể mở rộng:
- [ ] Realtime quiz với Socket.io
- [ ] Upload hình ảnh cho câu hỏi
- [ ] Nhiều loại câu hỏi (nhiều đáp án, điền từ, ghép cặp)
- [ ] Hệ thống thành tích và phần thưởng
- [ ] Export kết quả ra Excel/PDF
- [ ] Tích hợp Google/Facebook login
- [ ] Mobile app (React Native)
- [ ] Giao diện tiếng Việt/tiếng Anh

---

**Chúc bạn thành công với dự án! 🎉**

