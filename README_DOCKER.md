# 🎯 Quiz App - Docker Quick Start

## ⚡ Khởi động nhanh (3 bước)

### 1️⃣ Cài Docker Desktop
- Tải: https://www.docker.com/products/docker-desktop
- Cài đặt và khởi động (icon Docker màu xanh ở taskbar)

### 2️⃣ Khởi động dự án
```bash
# Double-click file này:
docker-start.bat
```

### 3️⃣ Chạy migration
```bash
# Sau khi các container đã chạy (chờ 10 giây), double-click:
docker-migrate.bat
```

## 🌐 Truy cập

- **Trang chủ**: http://localhost:8080/frontend/pages/index.html
- **Admin**: http://localhost:8080/frontend/pages/admin/dashboard.html
- **Backend API**: http://localhost:3000/health
- **TTS Service**: http://localhost:5000/health

## 🛑 Dừng dự án

```bash
# Double-click file này:
docker-stop.bat
```

## 📖 Xem logs

```bash
# Double-click file này:
docker-logs.bat
```

---

📄 **Chi tiết đầy đủ**: Xem file [DOCKER_HUONG_DAN.md](./DOCKER_HUONG_DAN.md)

## 🎁 Tính năng

✅ PostgreSQL 15 (database)  
✅ Node.js Backend (API)  
✅ Python TTS (Text-to-Speech)  
✅ Nginx Frontend (static files)  
✅ Auto-restart khi server reboot  
✅ Health checks tự động  
✅ Persistent volumes cho data và audio  

## 🔧 Lệnh hữu ích

```bash
# Xem trạng thái containers
docker-compose ps

# Restart 1 service
docker-compose restart backend

# Rebuild sau khi sửa code
docker-compose build backend
docker-compose up -d backend

# Xem logs của 1 service
docker-compose logs -f tts

# Vào shell của container
docker-compose exec backend sh
docker-compose exec postgres psql -U quizuser -d quiz_app
```

## 🚀 Deploy lên server

```bash
# Trên VPS Ubuntu
git clone <repo-url> /opt/quiz-app
cd /opt/quiz-app
cp .env.docker .env
nano .env  # Đổi password và JWT_SECRET
docker-compose up -d
docker-compose exec backend npm run migrate up
```

## 🐛 Sửa lỗi thường gặp

### Port bị chiếm

Sửa file `docker-compose.yml`, đổi:
```yaml
ports:
  - "9090:80"  # Frontend (đổi 8080 -> 9090)
  - "4000:3000"  # Backend (đổi 3000 -> 4000)
```

### Container không start

```bash
docker-compose logs <service-name>
docker-compose restart <service-name>
```

### Xóa toàn bộ và làm lại

```bash
docker-compose down -v  # ⚠️ Xóa luôn database!
docker-compose up -d
docker-compose exec backend npm run migrate up
```

---

**Cần trợ giúp?** Xem [DOCKER_HUONG_DAN.md](./DOCKER_HUONG_DAN.md) để biết thêm chi tiết!

