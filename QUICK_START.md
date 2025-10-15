# ⚡ Quick Start - Hướng dẫn Nhanh

Hướng dẫn nhanh để chạy ứng dụng Quiz App trong 5 phút!

## 📦 Cài đặt Nhanh

### 1. Chuẩn bị Database (2 phút)

```bash
# Tạo database
createdb quiz_app

# Import schema (chạy lần lượt từng file)
cd backend/database/migrations
psql -d quiz_app -f 001_create_users.sql
psql -d quiz_app -f 002_create_topics.sql
psql -d quiz_app -f 003_create_questions.sql
psql -d quiz_app -f 004_create_answers.sql
psql -d quiz_app -f 005_create_quiz_sessions.sql
psql -d quiz_app -f 006_create_user_answers.sql
psql -d quiz_app -f 007_create_leaderboards.sql

# Import dữ liệu mẫu
cd ../seeds
psql -d quiz_app -f 002_seed_topics.sql
```

### 2. Chạy Backend (1 phút)

```bash
cd backend

# Cài đặt
npm install

# Tạo file .env (Windows: copy, Mac/Linux: cp)
copy .env.example .env
# Chỉnh sửa DB_PASSWORD trong .env

# Chạy
npm run dev
```

✅ Backend chạy tại: `http://localhost:3000`

### 3. Chạy Python TTS (1 phút)

```bash
cd python-tts

# Tạo venv
python -m venv venv

# Activate (Windows)
venv\Scripts\activate
# hoặc (Mac/Linux)
source venv/bin/activate

# Cài đặt
pip install -r requirements.txt

# Chạy
python main.py
```

✅ TTS Service chạy tại: `http://localhost:5000`

### 4. Chạy Frontend (30 giây)

```bash
cd frontend

# Sử dụng Python
python -m http.server 8080

# HOẶC sử dụng Node.js
npx serve -p 8080
```

✅ Frontend chạy tại: `http://localhost:8080`

## 🎯 Sử dụng Ngay

### Đăng ký tài khoản Admin

1. Mở: `http://localhost:8080/pages/register.html`
2. Điền form:
   - Username: `admin`
   - Email: `admin@quiz.com`
   - Password: `123456`
   - Role: `Quản trị viên`
3. Click "Đăng ký"

### Tạo câu hỏi đầu tiên

1. Đăng nhập với tài khoản admin vừa tạo
2. Vào "Tạo câu hỏi" từ sidebar
3. Chọn chủ đề (đã có sẵn từ seed data)
4. Nhập câu hỏi và các đáp án
5. ✅ Tick "Tạo âm thanh tự động"
6. Click "Tạo câu hỏi"

### Tạo Quiz Session

1. Vào "Thuyết trình" từ sidebar
2. Chọn chủ đề
3. Click "Tạo phiên mới"
4. Lưu lại **MÃ PHIÊN** (VD: ABC123)
5. Chia sẻ mã này cho người chơi

### Tham gia Quiz (User)

1. Mở tab mới → Đăng ký tài khoản User
2. Username: `user1`, Password: `123456`, Role: `Người dùng`
3. Đăng nhập
4. Nhập **MÃ PHIÊN** vào ô input
5. Click "Tham gia"
6. Chờ admin bắt đầu quiz!

## 🔍 Kiểm tra

### Test Backend
```bash
curl http://localhost:3000/health
# Phải trả về: {"success":true,...}
```

### Test TTS Service
```bash
curl http://localhost:5000/health
# Phải trả về: {"success":true,"message":"TTS Service is running"}
```

### Test TTS Generation
```bash
curl -X POST http://localhost:5000/generate \
  -H "Content-Type: application/json" \
  -d '{"text":"Xin chào","type":"question"}'
# Phải trả về audio_url
```

## ⚠️ Lỗi thường gặp

### Backend không chạy
- Kiểm tra PostgreSQL đã bật chưa: `pg_isready`
- Kiểm tra port 3000 có bị chiếm không
- Xem file `.env` có đúng không

### TTS không hoạt động
- Đảm bảo đã activate venv: `(venv)` ở đầu dòng
- Cài lại: `pip install -r requirements.txt`
- Kiểm tra port 5000

### Frontend không gọi API
- Kiểm tra baseURL trong `frontend/assets/js/utils/api.js`
- Mở DevTools Console xem lỗi
- CORS: đảm bảo frontend chạy port 8080

## 📂 Cấu trúc thư mục tối thiểu

```
quiz-app/
├── backend/
│   ├── .env                    ← Tạo từ .env.example
│   ├── node_modules/          ← npm install
│   └── uploads/               ← Tự tạo
│
├── python-tts/
│   ├── .env                    ← Tạo từ .env.example
│   ├── venv/                  ← python -m venv venv
│   └── output/                ← Tự tạo
│
└── frontend/
    └── pages/                 ← Mở trong browser
```

## 🚀 Workflow Hoàn chỉnh

```
1. Admin đăng ký/đăng nhập
2. Admin tạo chủ đề
3. Admin tạo câu hỏi (với TTS)
4. Admin tạo phiên quiz → Lấy mã (VD: ABC123)
5. User đăng ký/đăng nhập
6. User nhập mã ABC123 để join
7. Admin start quiz
8. User trả lời câu hỏi
9. Hệ thống tự động tính điểm
10. Xem bảng xếp hạng
```

## 📞 Cần giúp đỡ?

- Xem [README.md](README.md) để có hướng dẫn chi tiết
- Xem [SETUP_GUIDE.md](docs/SETUP_GUIDE.md) cho troubleshooting
- Check logs trong terminal

---

**Happy Quizzing! 🎉**

