# 📂 Deploy Scripts & Documentation

Thư mục này chứa tất cả scripts và hướng dẫn để deploy Quiz App lên các nền tảng cloud.

## 📄 Files

### Scripts cho AWS EC2
- **`aws-ec2-setup.sh`**: Script tự động cài đặt Docker, Nginx, Certbot trên EC2 Ubuntu
- **`aws-deploy.sh`**: Script deploy ứng dụng (build, start containers, migrations)
- **`aws-nginx-config.sh`**: Script tự động cấu hình Nginx reverse proxy với domain

### Environment Configuration
- **`env.production.example`**: Template file `.env` cho production (AWS EC2)

### Documentation
- **`AWS_HUONG_DAN.md`**: Hướng dẫn chi tiết deploy lên AWS EC2 từ A-Z

## 🚀 Quick Start - AWS EC2

### 1. Tạo EC2 Instance
- AMI: Ubuntu Server 22.04 LTS
- Type: t2.small hoặc t3.medium
- Security Group: Ports 22, 80, 443

### 2. SSH vào server
```bash
ssh -i your-key.pem ubuntu@YOUR_EC2_IP
```

### 3. Setup server
```bash
# Upload scripts hoặc clone repo
cd /opt/quiz-app

# Chạy setup
chmod +x deploy/aws-ec2-setup.sh
./deploy/aws-ec2-setup.sh

# Logout và login lại
exit
ssh -i your-key.pem ubuntu@YOUR_EC2_IP
```

### 4. Cấu hình environment
```bash
cd /opt/quiz-app
cp deploy/env.production.example .env
nano .env
# Đổi DATABASE_PASSWORD và JWT_SECRET
```

### 5. Deploy
```bash
chmod +x deploy/aws-deploy.sh
./deploy/aws-deploy.sh
```

### 6. Setup domain & SSL
```bash
# Trỏ DNS A record về EC2 IP
# Sau đó:
sudo chmod +x deploy/aws-nginx-config.sh
sudo ./deploy/aws-nginx-config.sh your-domain.com
sudo certbot --nginx -d your-domain.com
```

## 📖 Chi tiết

Xem file **`AWS_HUONG_DAN.md`** để biết hướng dẫn chi tiết từng bước.

## 🛠 Maintenance Commands

```bash
# Xem logs
docker-compose logs -f

# Restart services
docker-compose restart

# Update code
git pull
./deploy/aws-deploy.sh

# Backup database
docker-compose exec postgres pg_dump -U quizuser quiz_app > backup.sql
```

## 🌐 Các nền tảng khác

### Google Cloud Platform (GCP)
Tương tự AWS, dùng Compute Engine với Ubuntu, script setup tương thích.

### DigitalOcean
Dùng Droplet Ubuntu 22.04, các script AWS có thể dùng trực tiếp.

### Azure
Dùng Virtual Machine Ubuntu 22.04, script AWS tương thích.

### Render / Railway / Fly.io
Các nền tảng PaaS này đã có Docker support, chỉ cần:
1. Connect GitHub repo
2. Set environment variables
3. Deploy tự động từ `docker-compose.yml`

---

**Tác giả**: Quiz App Team  
**Cập nhật**: 2025-10-18

