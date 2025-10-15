# 🎯 Quiz App - Ứng dụng Quản lý Câu hỏi Trắc nghiệm

Ứng dụng quản lý câu hỏi trắc nghiệm với phân quyền người dùng, hỗ trợ Text-to-Speech và bảng xếp hạng realtime.

## ✨ Tính năng

### 🔐 Xác thực & Bảo mật
- ✅ Đăng ký tài khoản với phân quyền (Admin/User)
- ✅ Đăng nhập với JWT authentication
- ✅ Quên mật khẩu (gửi link reset qua email)
- ✅ Đặt lại mật khẩu với token bảo mật
- ✅ Đổi mật khẩu khi đã đăng nhập

### 👨‍💼 Dành cho Admin (Người chủ trì)
- ✅ Quản lý chủ đề câu hỏi
- ✅ Tạo và quản lý câu hỏi trắc nghiệm
- ✅ Tự động tạo âm thanh cho câu hỏi/đáp án (TTS)
- ✅ Tạo phiên quiz và chia sẻ mã tham gia
- ✅ Thuyết trình câu hỏi theo thời gian thực
- ✅ Xem kết quả và bảng xếp hạng

### 👥 Dành cho User (Người dùng)
- ✅ Tham gia quiz bằng mã phiên
- ✅ Nghe âm thanh câu hỏi/đáp án
- ✅ Trả lời câu hỏi có giới hạn thời gian
- ✅ Xem điểm số và thứ hạng realtime
- ✅ Xem bảng xếp hạng theo chủ đề
- ✅ Theo dõi thống kê cá nhân

## 🛠️ Công nghệ sử dụng

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **PostgreSQL** - Database
- **JWT** - Authentication
- **bcrypt** - Password hashing

### Frontend
- **HTML5/CSS3** - Markup & Styling
- **JavaScript (Vanilla)** - Client-side logic
- **Fetch API** - HTTP requests

### Text-to-Speech
- **Python** - Runtime
- **edge-tts** - Microsoft Edge TTS
- **Flask** - API Server

## 📋 Yêu cầu hệ thống

- Node.js >= 14.x
- Python >= 3.8
- PostgreSQL >= 12
- npm hoặc yarn

## 🚀 Hướng dẫn cài đặt

### 1. Clone repository

```bash
git clone <repository-url>
cd quiz-app
```

### 2. Cài đặt PostgreSQL Database

```bash
# Tạo database
createdb quiz_app

# Import schema
psql -d quiz_app -f backend/database/migrations/001_create_users.sql
psql -d quiz_app -f backend/database/migrations/002_create_topics.sql
psql -d quiz_app -f backend/database/migrations/003_create_questions.sql
psql -d quiz_app -f backend/database/migrations/004_create_answers.sql
psql -d quiz_app -f backend/database/migrations/005_create_quiz_sessions.sql
psql -d quiz_app -f backend/database/migrations/006_create_user_answers.sql
psql -d quiz_app -f backend/database/migrations/007_create_leaderboards.sql

# (Tùy chọn) Import dữ liệu mẫu
psql -d quiz_app -f backend/database/seeds/002_seed_topics.sql
```

### 3. Cài đặt Backend (Node.js)

```bash
cd backend

# Cài đặt dependencies
npm install

# Tạo file .env
cp .env.example .env

# Chỉnh sửa .env với thông tin database của bạn
# DB_HOST=localhost
# DB_PORT=5432
# DB_NAME=quiz_app
# DB_USER=postgres
# DB_PASSWORD=your_password
# JWT_SECRET=your_secret_key

# Khởi chạy server
npm run dev
```

Backend sẽ chạy tại: `http://localhost:3000`

### 4. Cài đặt Python TTS Service

```bash
cd python-tts

# Tạo môi trường ảo
python -m venv venv

# Kích hoạt môi trường ảo
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Cài đặt dependencies
pip install -r requirements.txt

# Tạo file .env
cp .env.example .env

# Khởi chạy service
python main.py
```

TTS Service sẽ chạy tại: `http://localhost:5000`

### 5. Cài đặt Frontend

```bash
cd frontend

# Sử dụng Live Server hoặc bất kỳ static server nào
# Ví dụ với Python:
python -m http.server 8080

# Hoặc với Node.js serve:
npx serve -p 8080
```

Frontend sẽ chạy tại: `http://localhost:8080`

## 📁 Cấu trúc dự án

```
quiz-app/
├── backend/                    # Backend Node.js
│   ├── config/                # Cấu hình
│   ├── controllers/           # Business logic
│   ├── database/              # Migrations & Seeds
│   ├── middleware/            # Middleware
│   ├── routes/                # API routes
│   ├── services/              # Services
│   ├── utils/                 # Utilities
│   └── server.js              # Entry point
│
├── frontend/                   # Frontend
│   ├── assets/                # CSS, JS, Images
│   │   ├── css/
│   │   └── js/
│   └── pages/                 # HTML pages
│       ├── admin/
│       └── user/
│
├── python-tts/                 # TTS Service
│   ├── main.py                # Flask server
│   ├── requirements.txt       # Dependencies
│   └── output/                # Generated audio
│
└── README.md
```

## 🔑 Tài khoản mặc định

Sau khi import dữ liệu mẫu:

**Admin:**
- Username: `admin`
- Password: `123456`

**User:**
- Username: `user1`
- Password: `123456`

> ⚠️ **Lưu ý**: Đổi password ngay sau lần đăng nhập đầu tiên!

## 📖 API Documentation

### Authentication

#### Đăng nhập
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "123456"
}
```

#### Đăng ký
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "newuser",
  "email": "user@example.com",
  "password": "123456",
  "role": "user"
}
```

### Topics

#### Lấy danh sách chủ đề
```http
GET /api/topics
Authorization: Bearer <token>
```

#### Tạo chủ đề (Admin only)
```http
POST /api/topics
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Toán học",
  "description": "Câu hỏi về toán học"
}
```

### Questions

#### Lấy câu hỏi theo chủ đề
```http
GET /api/questions/topic/:topicId
Authorization: Bearer <token>
```

#### Tạo câu hỏi (Admin only)
```http
POST /api/questions
Authorization: Bearer <token>
Content-Type: application/json

{
  "topic_id": 1,
  "question_text": "Câu hỏi của bạn?",
  "difficulty": "medium",
  "points": 10,
  "time_limit": 30,
  "generate_audio": true,
  "answers": [
    {
      "answer_text": "Đáp án A",
      "is_correct": false
    },
    {
      "answer_text": "Đáp án B",
      "is_correct": true
    }
  ]
}
```

### Quiz

#### Tạo phiên quiz (Admin only)
```http
POST /api/quiz/create
Authorization: Bearer <token>
Content-Type: application/json

{
  "topic_id": 1
}
```

#### Tham gia quiz (User)
```http
POST /api/quiz/join
Authorization: Bearer <token>
Content-Type: application/json

{
  "session_code": "ABC123"
}
```

#### Gửi câu trả lời
```http
POST /api/quiz/:sessionId/answer
Authorization: Bearer <token>
Content-Type: application/json

{
  "question_id": 1,
  "answer_id": 2,
  "time_taken": 15
}
```

### Leaderboard

#### Bảng xếp hạng theo phiên
```http
GET /api/leaderboard/session/:sessionId
Authorization: Bearer <token>
```

#### Bảng xếp hạng toàn hệ thống
```http
GET /api/leaderboard/global
Authorization: Bearer <token>
```

## 🎨 Workflow sử dụng

### Workflow Admin

1. **Đăng nhập** → Dashboard
2. **Tạo chủ đề mới** (nếu cần)
3. **Tạo câu hỏi** với tùy chọn TTS
4. **Tạo phiên quiz** → Nhận mã phiên (VD: ABC123)
5. **Chia sẻ mã phiên** với người dùng
6. **Bắt đầu quiz** khi đã đủ người tham gia
7. **Theo dõi kết quả** realtime
8. **Kết thúc quiz** → Xem bảng xếp hạng

### Workflow User

1. **Đăng nhập** → Trang chủ
2. **Nhập mã phiên** quiz
3. **Chờ admin bắt đầu** quiz
4. **Trả lời câu hỏi** (có thể nghe audio)
5. **Xem điểm số** sau mỗi câu
6. **Xem kết quả cuối cùng** và thứ hạng
7. **Xem bảng xếp hạng** tổng thể

## 🐛 Debug & Troubleshooting

### Backend không kết nối được database
```bash
# Kiểm tra PostgreSQL đang chạy
pg_isready

# Kiểm tra connection string trong .env
# Đảm bảo DB_HOST, DB_PORT, DB_USER, DB_PASSWORD đúng
```

### TTS Service không hoạt động
```bash
# Kiểm tra Python service đang chạy
curl http://localhost:5000/health

# Kiểm tra dependencies
pip list | grep edge-tts

# Xem logs
python main.py
```

### Frontend không gọi được API
- Kiểm tra CORS settings trong backend
- Đảm bảo `baseURL` trong `api.js` đúng
- Mở DevTools Console để xem lỗi

## 🔒 Security

- Passwords được hash với bcrypt (salt rounds: 10)
- JWT tokens cho authentication
- Input validation trên cả client và server
- SQL injection prevention với parameterized queries
- XSS prevention với HTML escaping

## 📝 License

MIT License

## 👥 Contributors

- Bạn - Developer

## 🙏 Credits

- [edge-tts](https://github.com/rany2/edge-tts) - TTS library
- [PostgreSQL](https://www.postgresql.org/) - Database
- [Express.js](https://expressjs.com/) - Web framework
- [Flask](https://flask.palletsprojects.com/) - Python web framework

## 📞 Hỗ trợ

Nếu bạn gặp vấn đề, vui lòng:
1. Kiểm tra phần Troubleshooting
2. Xem logs của từng service
3. Tạo Issue trên GitHub

---

**Chúc bạn sử dụng app hiệu quả! 🎉**

