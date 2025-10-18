# 🐳 Hướng dẫn chạy dự án Quiz App với Docker

## 📋 Yêu cầu

- **Docker Desktop** cho Windows (phiên bản 4.0+)
- **Docker Compose** (đã tích hợp sẵn trong Docker Desktop)
- **Git** (tùy chọn, để clone dự án)

## 🚀 Cách sử dụng nhanh

### 1. Cài đặt Docker Desktop

- Tải về: https://www.docker.com/products/docker-desktop
- Cài đặt và khởi động Docker Desktop
- Đảm bảo Docker đang chạy (icon Docker ở system tray màu xanh)

### 2. Chuẩn bị dự án

```bash
# Clone dự án (nếu từ git)
git clone <repository-url>
cd "Du an cau hoi trac nghiem"

# Hoặc copy toàn bộ thư mục dự án vào máy
```

### 3. Cấu hình môi trường (Tùy chọn)

Tạo file `.env` trong thư mục gốc (hoặc copy từ `.env.docker`):

```env
DATABASE_USER=quizuser
DATABASE_PASSWORD=quizpass123
DATABASE_NAME=quiz_app
DATABASE_PORT=5432
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
NODE_ENV=production
```

> ⚠️ **Lưu ý**: Đổi `JWT_SECRET` thành chuỗi ngẫu nhiên mạnh trước khi deploy production!

### 4. Khởi động tất cả services

#### Cách 1: Dùng script Windows (Khuyến nghị)
```bash
# Double-click file này:
docker-start.bat
```

#### Cách 2: Dùng lệnh thủ công
```bash
# Build tất cả images
docker-compose build

# Khởi động tất cả containers
docker-compose up -d

# Xem trạng thái
docker-compose ps
```

### 5. Chạy Database Migration

Sau khi các container đã chạy (khoảng 10-15 giây), chạy migration:

```bash
# Double-click file này:
docker-migrate.bat

# Hoặc chạy thủ công:
docker-compose exec backend npm run migrate up
```

### 6. Truy cập ứng dụng

- **Frontend**: http://localhost:8080/frontend/pages/index.html
- **Admin Dashboard**: http://localhost:8080/frontend/pages/admin/dashboard.html
- **Backend API**: http://localhost:3000/health
- **TTS Service**: http://localhost:5000/health
- **Database**: `localhost:5432` (dùng pgAdmin hoặc DBeaver)

### 7. Tài khoản mặc định

Sau khi chạy migration, đăng ký tài khoản admin đầu tiên tại:
http://localhost:8080/frontend/pages/register.html

## 🛠 Quản lý Docker

### Xem logs real-time
```bash
docker-logs.bat
# Hoặc:
docker-compose logs -f

# Xem logs của 1 service:
docker-compose logs -f backend
docker-compose logs -f tts
docker-compose logs -f postgres
```

### Dừng tất cả services
```bash
docker-stop.bat
# Hoặc:
docker-compose down
```

### Khởi động lại services
```bash
docker-compose restart

# Hoặc khởi động lại 1 service:
docker-compose restart backend
```

### Xóa tất cả (bao gồm volumes/data)
```bash
docker-compose down -v
# ⚠️ Lệnh này sẽ XÓA TOÀN BỘ DATABASE!
```

### Rebuild khi code thay đổi
```bash
# Rebuild tất cả
docker-compose build --no-cache
docker-compose up -d

# Hoặc rebuild 1 service:
docker-compose build backend
docker-compose up -d backend
```

## 📦 Cấu trúc Docker

### Services

1. **postgres** (PostgreSQL 15)
   - Port: `5432`
   - Volume: `postgres_data` (lưu trữ database)
   - Health check: kiểm tra kết nối DB

2. **tts** (Python TTS Service)
   - Port: `5000`
   - Volume: `audio_files` (chia sẻ với backend)
   - Thư viện: Flask, edge-tts, gTTS

3. **backend** (Node.js API)
   - Port: `3000`
   - Volume: `audio_files` (mount tại `/app/uploads`)
   - Dependencies: postgres, tts

4. **frontend** (Nginx)
   - Port: `8080`
   - Serve static files
   - Reverse proxy (nếu cần)

### Volumes

- `postgres_data`: Lưu database PostgreSQL (persistent)
- `audio_files`: Chia sẻ files âm thanh giữa TTS và Backend (persistent)

### Network

- `quiz-network`: Bridge network nội bộ cho các containers giao tiếp

## 🌐 Deploy lên server (Production)

### 1. Chuẩn bị VPS

```bash
# Cài Docker + Docker Compose trên Ubuntu
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Cài Docker Compose
sudo apt-get update
sudo apt-get install docker-compose-plugin
```

### 2. Upload code

```bash
# Từ máy local
scp -r "C:\7. Python code\Du an cau hoi trac nghiem" user@server-ip:/opt/quiz-app

# Hoặc dùng Git
ssh user@server-ip
cd /opt
git clone <repository-url> quiz-app
cd quiz-app
```

### 3. Cấu hình production

```bash
# Tạo file .env
nano .env

# Nội dung:
DATABASE_USER=quizuser
DATABASE_PASSWORD=STRONG_PASSWORD_HERE
DATABASE_NAME=quiz_app
JWT_SECRET=VERY_STRONG_SECRET_MIN_32_CHARS
NODE_ENV=production
```

### 4. Chạy trên server

```bash
# Build và start
docker-compose up -d

# Chạy migration
docker-compose exec backend npm run migrate up

# Xem logs
docker-compose logs -f
```

### 5. Cấu hình domain + SSL (Nginx reverse proxy)

```nginx
# /etc/nginx/sites-available/quiz.conf
server {
    listen 80;
    server_name quiz.yourdomain.com;

    location / {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /api/ {
        proxy_pass http://localhost:3000/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /uploads/ {
        proxy_pass http://localhost:3000/uploads/;
        add_header Access-Control-Allow-Origin *;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/quiz.conf /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Cài SSL
sudo certbot --nginx -d quiz.yourdomain.com
```

## 🐛 Troubleshooting

### Container không start

```bash
# Xem logs chi tiết
docker-compose logs backend

# Kiểm tra container status
docker-compose ps

# Restart container
docker-compose restart backend
```

### Database connection failed

```bash
# Kiểm tra postgres đang chạy
docker-compose ps postgres

# Xem logs postgres
docker-compose logs postgres

# Vào container postgres để test
docker-compose exec postgres psql -U quizuser -d quiz_app
```

### TTS không hoạt động

```bash
# Test TTS service
curl http://localhost:5000/health

# Xem logs TTS
docker-compose logs tts

# Vào container để debug
docker-compose exec tts python -c "import edge_tts; print(edge_tts.__version__)"
```

### Port đã được sử dụng

Sửa file `docker-compose.yml`, đổi port mapping:

```yaml
services:
  frontend:
    ports:
      - "9090:80"  # Đổi 8080 thành 9090
```

### Audio không phát

```bash
# Kiểm tra volume
docker volume inspect quiz_audio_files

# Xem files trong container
docker-compose exec backend ls -la /app/uploads/audio/

# Test tạo audio
curl -X POST http://localhost:5000/generate \
  -H "Content-Type: application/json" \
  -d '{"text": "Xin chào", "type": "question"}'
```

## 📝 Notes

- **Volumes persistent**: Dữ liệu database và audio files sẽ được giữ lại khi restart containers.
- **Auto-restart**: Tất cả containers có `restart: unless-stopped`, tự động khởi động khi server reboot.
- **Health checks**: Mỗi service có health check, Docker sẽ tự động restart nếu unhealthy.
- **Logs rotation**: Cấu hình log rotation để tránh đầy disk:

```json
// /etc/docker/daemon.json
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  }
}
```

## 🎯 Lợi ích của Docker

✅ **Portable**: Chạy giống hệt trên mọi môi trường (Windows, Linux, Mac)  
✅ **Isolated**: Mỗi service chạy độc lập, không conflict thư viện  
✅ **Scalable**: Dễ dàng scale từng service (backend, TTS)  
✅ **Consistent**: Không còn "works on my machine"  
✅ **Easy Deploy**: 1 lệnh để deploy toàn bộ stack  

---

**Tác giả**: Quiz App Team  
**Phiên bản**: 1.0.0  
**Ngày cập nhật**: 2025-10-18

