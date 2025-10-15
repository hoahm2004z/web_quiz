# 🚀 Hướng dẫn Chạy Dự Án Lần Đầu - Cho Người Mới

Hướng dẫn chi tiết từng bước để chạy dự án Quiz App lần đầu tiên.

---

## 📋 Checklist Chuẩn bị

Trước khi bắt đầu, đảm bảo đã cài đặt:

- [ ] **Node.js** (version 14+): [Download](https://nodejs.org/)
- [ ] **Python** (version 3.8+): [Download](https://www.python.org/)
- [ ] **PostgreSQL** (version 12+): [Xem hướng dẫn](HUONG_DAN_POSTGRESQL_CHO_NGUOI_MOI.md)

**Kiểm tra:**
```bash
node --version    # v14.x trở lên
npm --version     # 6.x trở lên
python --version  # 3.8 trở lên
psql --version    # 12.x trở lên
```

---

## 🎯 Tổng quan 3 phần của dự án

```
┌─────────────────────────────────────────┐
│  QUIZ APP                               │
├─────────────────────────────────────────┤
│                                         │
│  1. BACKEND (Node.js)                   │
│     → Xử lý logic, API                  │
│     → Port: 3000                        │
│                                         │
│  2. PYTHON TTS (Python)                 │
│     → Tạo âm thanh                      │
│     → Port: 5000                        │
│                                         │
│  3. FRONTEND (HTML/CSS/JS)              │
│     → Giao diện người dùng              │
│     → Port: 8080                        │
│                                         │
│  4. DATABASE (PostgreSQL)               │
│     → Lưu trữ dữ liệu                   │
│     → Port: 5432                        │
│                                         │
└─────────────────────────────────────────┘
```

**Cả 4 phần phải chạy cùng lúc!**

---

## 📖 Bước 1: Setup Database (PostgreSQL)

### 1.1. Tạo Database

Mở **Terminal/CMD**:

```bash
# Tạo database tên "quiz_app"
createdb -U postgres quiz_app
```

Nhập password PostgreSQL khi được hỏi.

### 1.2. Import Schema (Tạo bảng)

**Windows:**
```cmd
cd backend\database\migrations

psql -U postgres -d quiz_app -f 001_create_users.sql
psql -U postgres -d quiz_app -f 002_create_topics.sql
psql -U postgres -d quiz_app -f 003_create_questions.sql
psql -U postgres -d quiz_app -f 004_create_answers.sql
psql -U postgres -d quiz_app -f 005_create_quiz_sessions.sql
psql -U postgres -d quiz_app -f 006_create_user_answers.sql
psql -U postgres -d quiz_app -f 007_create_leaderboards.sql
psql -U postgres -d quiz_app -f 008_add_password_reset.sql
```

**macOS/Linux:**
```bash
cd backend/database/migrations

for file in *.sql; do
    psql -U postgres -d quiz_app -f "$file"
done
```

### 1.3. Import dữ liệu mẫu (Optional)

```bash
cd ../seeds
psql -U postgres -d quiz_app -f 002_seed_topics.sql
```

### ✅ Kiểm tra

```bash
psql -U postgres -d quiz_app
```

Trong psql:
```sql
\dt  -- Phải thấy 8 bảng
\q   -- Thoát
```

---

## 📖 Bước 2: Setup Backend (Node.js)

### 2.1. Cài đặt Dependencies

```bash
cd backend
npm install
```

**Đợi vài phút để npm tải các thư viện.**

### 2.2. Tạo file .env

**Windows:**
```cmd
copy .env.example .env
```

**macOS/Linux:**
```bash
cp .env.example .env
```

### 2.3. Cấu hình .env

Mở file `backend/.env` bằng notepad/VSCode và sửa:

```env
# Database - ⚠️ QUAN TRỌNG: Thay password của bạn!
DB_HOST=localhost
DB_PORT=5432
DB_NAME=quiz_app
DB_USER=postgres
DB_PASSWORD=123456           # ← Thay bằng password PostgreSQL của bạn

# Server
PORT=3000
NODE_ENV=development

# JWT - Thay bằng chuỗi bất kỳ
JWT_SECRET=my_super_secret_key_xyz_123
JWT_EXPIRE=24h

# Python TTS Service
TTS_SERVICE_URL=http://localhost:5000

# CORS
CORS_ORIGIN=http://localhost:8080

# Frontend URL (cho reset password)
FRONTEND_URL=http://localhost:8080
```

### 2.4. Tạo thư mục uploads

```bash
# Từ thư mục backend
mkdir uploads
cd uploads
mkdir audio
cd audio
mkdir questions
mkdir answers
cd ../..
```

**Hoặc (Windows):**
```cmd
mkdir uploads\audio\questions
mkdir uploads\audio\answers
```

### 2.5. Chạy Backend

```bash
npm run dev
```

**Kết quả mong đợi:**
```
✅ Đã kết nối tới PostgreSQL database
╔═══════════════════════════════════════╗
║   🚀 Quiz App Server Started          ║
║                                       ║
║   Port: 3000                          ║
║   Environment: development            ║
║   URL: http://localhost:3000          ║
╚═══════════════════════════════════════╝
```

**✅ Backend đang chạy!** Giữ nguyên terminal này.

### Test Backend

Mở tab terminal mới, chạy:

```bash
curl http://localhost:3000/health
```

Phải thấy:
```json
{"success":true,"message":"Server is running",...}
```

---

## 📖 Bước 3: Setup Python TTS Service

### 3.1. Tạo Virtual Environment

Mở **terminal/CMD mới** (giữ nguyên terminal backend):

```bash
cd python-tts
```

**Windows:**
```cmd
python -m venv venv
venv\Scripts\activate
```

**macOS/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

**Sau khi activate, bạn sẽ thấy `(venv)` ở đầu dòng.**

### 3.2. Cài đặt Dependencies

```bash
pip install -r requirements.txt
```

**Đợi vài phút để pip tải thư viện.**

### 3.3. Tạo file .env (Optional)

```bash
# Windows
copy .env.example .env

# macOS/Linux
cp .env.example .env
```

### 3.4. Tạo thư mục output

```bash
mkdir output
cd output
mkdir questions
mkdir answers
cd ..
```

### 3.5. Chạy TTS Service

```bash
python main.py
```

**Kết quả mong đợi:**
```
╔═══════════════════════════════════════╗
║   🎙️  TTS Service Started              ║
║                                       ║
║   Port: 5000                          ║
║   Voice: vi-VN-HoaiMyNeural           ║
║   URL: http://localhost:5000          ║
╚═══════════════════════════════════════╝
```

**✅ TTS Service đang chạy!** Giữ nguyên terminal này.

### Test TTS Service

Mở tab terminal mới:

```bash
curl http://localhost:5000/health
```

Phải thấy:
```json
{"success":true,"message":"TTS Service is running",...}
```

---

## 📖 Bước 4: Chạy Frontend

### 4.1. Mở terminal mới

Mở **terminal/CMD mới** (giữ nguyên 2 terminal trước):

```bash
cd frontend
```

### 4.2. Chạy Static Server

**Cách 1: Dùng Python**
```bash
# Python 3
python -m http.server 8080

# Hoặc Python 2
python -m SimpleHTTPServer 8080
```

**Cách 2: Dùng Node.js**
```bash
npx serve -p 8080
```

**Cách 3: Dùng Live Server (VS Code)**
- Cài extension "Live Server"
- Mở file `frontend/pages/index.html`
- Click chuột phải → "Open with Live Server"

**Kết quả:**
```
Serving HTTP on 0.0.0.0 port 8080 ...
```

**✅ Frontend đang chạy!**

---

## 📖 Bước 5: Mở ứng dụng trong Browser

### 5.1. Mở Browser

Mở **Chrome/Firefox/Edge** và vào:

```
http://localhost:8080/pages/index.html
```

**Bạn sẽ thấy trang chủ Quiz App!** 🎉

### 5.2. Đăng ký tài khoản Admin

1. Click **"Đăng ký"**
2. Điền form:
   - **Username**: `admin`
   - **Email**: `admin@quiz.com`
   - **Password**: `123456`
   - **Xác nhận password**: `123456`
   - **Vai trò**: Chọn **"Quản trị viên"**
3. Click **"Đăng ký"**
4. Chuyển sang trang đăng nhập

### 5.3. Đăng nhập

1. **Username**: `admin`
2. **Password**: `123456`
3. Click **"Đăng nhập"**

**→ Bạn sẽ vào Dashboard Admin!** 🎊

---

## 📖 Bước 6: Test tính năng

### Test 1: Tạo câu hỏi (Admin)

1. Vào **"Tạo câu hỏi"** từ sidebar
2. Chọn chủ đề (vd: "Toán học")
3. Nhập câu hỏi: "2 + 2 = ?"
4. Nhập 4 đáp án:
   - A: 3 (không đúng)
   - B: 4 (✅ tick đúng)
   - C: 5 (không đúng)
   - D: 6 (không đúng)
5. ✅ **Tick "Tạo âm thanh tự động"**
6. Click **"Tạo câu hỏi"**

**Kiểm tra terminal Python TTS** - phải thấy:
```
📧 Audio generated successfully
```

### Test 2: Tạo Quiz Session (Admin)

1. Vào **"Thuyết trình"**
2. Chọn chủ đề
3. Click **"Tạo phiên mới"**
4. **Lưu lại MÃ PHIÊN** (vd: ABC123)

### Test 3: Tham gia Quiz (User)

1. **Mở tab Incognito/Private** trong browser
2. Vào: `http://localhost:8080/pages/register.html`
3. Đăng ký tài khoản User:
   - Username: `user1`
   - Email: `user1@quiz.com`
   - Password: `123456`
   - Vai trò: **"Người dùng"**
4. Đăng nhập
5. Nhập **MÃ PHIÊN** (ABC123) vào ô input
6. Click **"Tham gia"**
7. **Trả lời câu hỏi!**

### Test 4: Xem Bảng xếp hạng

Sau khi hoàn thành quiz:
- Admin: Vào "Bảng xếp hạng"
- User: Click "Xem bảng xếp hạng"

---

## 🔍 Kiểm tra nhanh

### ✅ Checklist

- [ ] Backend chạy tại port 3000
- [ ] Python TTS chạy tại port 5000
- [ ] Frontend chạy tại port 8080
- [ ] PostgreSQL chạy tại port 5432
- [ ] Có thể đăng ký/đăng nhập
- [ ] Admin có thể tạo câu hỏi
- [ ] TTS tạo được âm thanh
- [ ] User có thể tham gia quiz
- [ ] Xem được bảng xếp hạng

### 🎯 4 terminal phải chạy

```
Terminal 1: Backend (npm run dev)
Terminal 2: Python TTS (python main.py)
Terminal 3: Frontend (python -m http.server 8080)
Terminal 4: (Để chạy lệnh test)
```

---

## ❌ Troubleshooting

### Lỗi: Backend không kết nối database

**Triệu chứng:**
```
❌ Lỗi kết nối database
```

**Cách fix:**
1. Kiểm tra PostgreSQL đang chạy:
   ```bash
   pg_isready
   ```
2. Kiểm tra password trong `backend/.env`
3. Kiểm tra database `quiz_app` đã tồn tại:
   ```bash
   psql -U postgres -l | grep quiz_app
   ```

### Lỗi: Port already in use

**Triệu chứng:**
```
Error: listen EADDRINUSE: address already in use :::3000
```

**Cách fix:**

**Windows:**
```cmd
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**macOS/Linux:**
```bash
lsof -ti:3000 | xargs kill -9
```

### Lỗi: TTS không tạo âm thanh

**Triệu chứng:**
- Tạo câu hỏi thành công nhưng không có audio

**Cách fix:**
1. Kiểm tra Python TTS đang chạy
2. Test TTS:
   ```bash
   curl http://localhost:5000/health
   ```
3. Kiểm tra `backend/.env`:
   ```
   TTS_SERVICE_URL=http://localhost:5000
   ```

### Lỗi: Frontend không gọi được API

**Triệu chứng:**
- Mở DevTools Console thấy lỗi CORS

**Cách fix:**
1. Kiểm tra frontend chạy đúng port 8080
2. Kiểm tra `backend/.env`:
   ```
   CORS_ORIGIN=http://localhost:8080
   ```
3. Restart backend

### Lỗi: ModuleNotFoundError (Python)

**Triệu chứng:**
```
ModuleNotFoundError: No module named 'edge_tts'
```

**Cách fix:**
1. Đảm bảo đã activate venv:
   ```bash
   # Phải thấy (venv) ở đầu dòng
   ```
2. Cài lại dependencies:
   ```bash
   pip install -r requirements.txt
   ```

---

## 📁 Cấu trúc thư mục chuẩn

Sau khi setup xong:

```
quiz-app/
├── backend/
│   ├── node_modules/      ✅ (sau npm install)
│   ├── uploads/           ✅ (tự tạo)
│   │   └── audio/
│   │       ├── questions/
│   │       └── answers/
│   ├── .env               ✅ (copy từ .env.example)
│   └── ...
│
├── python-tts/
│   ├── venv/              ✅ (sau python -m venv venv)
│   ├── output/            ✅ (tự tạo)
│   │   ├── questions/
│   │   └── answers/
│   ├── .env               ✅ (optional)
│   └── ...
│
└── frontend/
    └── pages/
```

---

## 🎓 Tóm tắt lệnh quan trọng

### Khởi động dự án (4 terminal)

```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Python TTS
cd python-tts
source venv/bin/activate  # macOS/Linux
venv\Scripts\activate     # Windows
python main.py

# Terminal 3: Frontend
cd frontend
python -m http.server 8080

# Terminal 4: Database
# PostgreSQL tự chạy nền (không cần terminal)
```

### Dừng dự án

- **Ctrl + C** trong từng terminal
- Hoặc đóng terminal

### Khởi động lại

Chỉ cần chạy lại 3 lệnh trong terminal 1, 2, 3.

---

## 📚 Học thêm

**Nếu bạn muốn hiểu sâu hơn:**

1. **Node.js**: [NodeJS.org](https://nodejs.org/)
2. **PostgreSQL**: Xem file `HUONG_DAN_POSTGRESQL_CHO_NGUOI_MOI.md`
3. **JavaScript**: [MDN Web Docs](https://developer.mozilla.org/)
4. **SQL**: [SQLBolt](https://sqlbolt.com/)

---

## ✨ Bước tiếp theo

Sau khi chạy thành công:

1. ✅ Tạo nhiều câu hỏi hơn
2. ✅ Test tính năng quiz với bạn bè
3. ✅ Thử tính năng "Quên mật khẩu"
4. ✅ Xem bảng xếp hạng
5. ✅ Tùy chỉnh giao diện (CSS)
6. ✅ Thêm tính năng mới

---

**Chúc bạn thành công! 🎉**

Nếu gặp khó khăn, hãy đọc lại từng bước một cách cẩn thận.

