# 🚀 Hướng dẫn Deploy Quiz App lên AWS EC2

## 📋 Yêu cầu

- Tài khoản AWS (Free Tier được)
- Domain (tùy chọn, nhưng khuyến nghị)
- SSH client (PuTTY cho Windows hoặc Terminal cho Linux/Mac)

---

## 🎯 Bước 1: Tạo EC2 Instance

### 1.1 Đăng nhập AWS Console
- Truy cập: https://console.aws.amazon.com
- Vào **EC2 Dashboard**

### 1.2 Launch Instance
1. Nhấn **"Launch Instance"**
2. **Name**: `quiz-app-server`
3. **AMI**: Chọn **Ubuntu Server 22.04 LTS** (Free tier eligible)
4. **Instance Type**: 
   - Development: `t2.micro` (1 vCPU, 1 GB RAM) - Free tier
   - Production: `t2.small` hoặc `t3.medium` (khuyến nghị)
5. **Key pair**: 
   - Create new key pair
   - Name: `quiz-app-key`
   - Type: RSA
   - Format: `.pem` (Linux/Mac) hoặc `.ppk` (Windows PuTTY)
   - **LƯU FILE KEY AN TOÀN!**

### 1.3 Configure Security Group
Tạo security group mới với rules:

| Type        | Protocol | Port Range | Source    | Description           |
|-------------|----------|------------|-----------|-----------------------|
| SSH         | TCP      | 22         | My IP     | SSH access            |
| HTTP        | TCP      | 80         | 0.0.0.0/0 | Web traffic           |
| HTTPS       | TCP      | 443        | 0.0.0.0/0 | Secure web traffic    |
| Custom TCP  | TCP      | 8080       | 0.0.0.0/0 | Frontend (temporary)  |
| Custom TCP  | TCP      | 3000       | 0.0.0.0/0 | Backend API (temp)    |

> **Lưu ý**: Sau khi setup Nginx, có thể đóng port 8080 và 3000 lại.

### 1.4 Configure Storage
- **Size**: Tối thiểu 20 GB (Free tier cho phép 30 GB)
- **Type**: gp3 (General Purpose SSD)

### 1.5 Launch
- Review và nhấn **"Launch Instance"**
- Chờ instance chạy (status: Running)
- Note lại **Public IPv4 address** (ví dụ: `3.25.123.45`)

---

## 🔐 Bước 2: Kết nối SSH vào EC2

### Windows (PuTTY):
```bash
# Convert .pem to .ppk bằng PuTTYgen nếu cần
# Mở PuTTY:
Host: ubuntu@YOUR_EC2_IP
Port: 22
Auth: Browse to your .ppk file
```

### Linux/Mac:
```bash
# Set permission cho key file
chmod 400 quiz-app-key.pem

# SSH vào server
ssh -i quiz-app-key.pem ubuntu@YOUR_EC2_IP
```

---

## ⚙️ Bước 3: Setup Server

### 3.1 Chạy script tự động setup
```bash
# Tải script setup
wget https://raw.githubusercontent.com/YOUR_REPO/main/deploy/aws-ec2-setup.sh
# Hoặc nếu đã upload code:
cd /opt/quiz-app
chmod +x deploy/aws-ec2-setup.sh
./deploy/aws-ec2-setup.sh
```

Script này sẽ cài:
- Docker & Docker Compose
- Nginx
- Certbot (SSL)
- Git
- Firewall (UFW)

### 3.2 Logout và login lại
```bash
exit
ssh -i quiz-app-key.pem ubuntu@YOUR_EC2_IP
```

---

## 📦 Bước 4: Upload Code lên Server

### Cách 1: Dùng Git (Khuyến nghị)
```bash
# Trên server
cd /opt/quiz-app
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git .
```

### Cách 2: Upload qua SCP (từ máy local)
```bash
# Windows (WinSCP) hoặc Linux/Mac:
scp -i quiz-app-key.pem -r "C:\7. Python code\Du an cau hoi trac nghiem\*" ubuntu@YOUR_EC2_IP:/opt/quiz-app/
```

### Cách 3: Upload qua FileZilla
- Protocol: SFTP
- Host: YOUR_EC2_IP
- Port: 22
- Logon Type: Key file
- User: ubuntu
- Key file: quiz-app-key.pem

---

## 🔧 Bước 5: Cấu hình Environment

```bash
cd /opt/quiz-app

# Copy template
cp deploy/.env.production .env

# Chỉnh sửa file .env
nano .env
```

**QUAN TRỌNG**: Phải đổi những giá trị này:

```env
# ⚠️ ĐỔI MẬT KHẨU DATABASE
DATABASE_PASSWORD=YourStrongPassword123!@#

# ⚠️ ĐỔI JWT SECRET (tối thiểu 32 ký tự ngẫu nhiên)
JWT_SECRET=5f8d9a2b1c3e4f7g8h9i0j1k2l3m4n5o6p7q8r9s0t1u2v3w4x5y6z7

# Nếu có domain, đổi CORS_ORIGIN
CORS_ORIGIN=https://quiz.yourdomain.com
```

Lưu file: `Ctrl + X` → `Y` → `Enter`

---

## 🐳 Bước 6: Deploy với Docker

```bash
cd /opt/quiz-app

# Cho phép chạy script
chmod +x deploy/aws-deploy.sh

# Deploy
./deploy/aws-deploy.sh
```

Script này sẽ:
1. Dừng containers cũ (nếu có)
2. Build Docker images
3. Start tất cả services
4. Chạy database migrations
5. Kiểm tra health checks

**Kiểm tra:**
```bash
# Xem logs
docker-compose logs -f

# Xem trạng thái
docker-compose ps

# Test endpoints
curl http://localhost:3000/health
curl http://localhost:5000/health
curl http://localhost:8080/health
```

---

## 🌐 Bước 7: Cấu hình Domain & Nginx

### 7.1 Trỏ Domain về EC2
Vào nhà cung cấp domain (GoDaddy, Namecheap, etc), tạo DNS record:

| Type | Name | Value           | TTL  |
|------|------|-----------------|------|
| A    | @    | YOUR_EC2_IP     | 3600 |
| A    | www  | YOUR_EC2_IP     | 3600 |

Chờ DNS propagate (5-30 phút). Kiểm tra:
```bash
ping quiz.yourdomain.com
```

### 7.2 Setup Nginx Reverse Proxy
```bash
cd /opt/quiz-app
sudo chmod +x deploy/aws-nginx-config.sh
sudo ./deploy/aws-nginx-config.sh quiz.yourdomain.com
```

**Kiểm tra:**
- Truy cập: http://quiz.yourdomain.com

---

## 🔒 Bước 8: Cài SSL Certificate (HTTPS)

```bash
# Tự động với Certbot
sudo certbot --nginx -d quiz.yourdomain.com -d www.quiz.yourdomain.com

# Làm theo hướng dẫn:
# - Email: your@email.com
# - Agree to Terms: Yes
# - Redirect HTTP to HTTPS: Yes (option 2)
```

**Kiểm tra:**
- Truy cập: https://quiz.yourdomain.com
- Xem certificate: click vào ổ khóa trên trình duyệt

**Auto-renewal:**
```bash
# Certbot tự động renew, test bằng:
sudo certbot renew --dry-run
```

---

## ✅ Bước 9: Kiểm tra & Tạo tài khoản Admin

### 9.1 Truy cập ứng dụng
- **Trang chủ**: https://quiz.yourdomain.com/frontend/pages/index.html
- **Đăng ký Admin**: https://quiz.yourdomain.com/frontend/pages/register.html

### 9.2 Tạo tài khoản Admin đầu tiên
1. Đăng ký với email/username/password
2. Login
3. Nếu cần thay đổi role thành admin:
```bash
# SSH vào server
ssh -i quiz-app-key.pem ubuntu@YOUR_EC2_IP

# Vào database
docker-compose exec postgres psql -U quizuser -d quiz_app

# Thay đổi user thành admin
UPDATE users SET role = 'admin' WHERE username = 'yourusername';

# Thoát
\q
```

### 9.3 Test các tính năng
- ✅ Tạo chủ đề
- ✅ Tạo câu hỏi (với audio)
- ✅ Import hàng loạt
- ✅ Trình chiếu quiz
- ✅ Phát audio TTS

---

## 🔧 Quản lý & Bảo trì

### Xem logs real-time
```bash
cd /opt/quiz-app
docker-compose logs -f

# Hoặc xem từng service:
docker-compose logs -f backend
docker-compose logs -f tts
docker-compose logs -f postgres
```

### Restart services
```bash
# Restart tất cả
docker-compose restart

# Restart 1 service
docker-compose restart backend
```

### Update code mới
```bash
cd /opt/quiz-app

# Pull code mới
git pull

# Rebuild và restart
docker-compose build backend
docker-compose up -d

# Hoặc dùng script:
./deploy/aws-deploy.sh
```

### Backup database
```bash
# Tạo backup
docker-compose exec postgres pg_dump -U quizuser quiz_app > backup-$(date +%Y%m%d).sql

# Restore backup
docker-compose exec -T postgres psql -U quizuser quiz_app < backup-20251018.sql
```

### Monitor resources
```bash
# CPU, RAM usage
docker stats

# Disk space
df -h

# Logs size
du -sh /var/lib/docker
```

---

## 🛡️ Bảo mật (Security Hardening)

### 1. Thay đổi SSH port (tùy chọn)
```bash
sudo nano /etc/ssh/sshd_config
# Đổi Port 22 -> Port 2222
sudo systemctl restart sshd

# Update security group để allow port 2222
```

### 2. Disable password authentication
```bash
sudo nano /etc/ssh/sshd_config
# PasswordAuthentication no
sudo systemctl restart sshd
```

### 3. Setup fail2ban
```bash
sudo apt-get install fail2ban -y
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

### 4. Enable auto-updates
```bash
sudo apt-get install unattended-upgrades -y
sudo dpkg-reconfigure --priority=low unattended-upgrades
```

### 5. Đóng ports không cần thiết
Sau khi Nginx đã chạy, update Security Group:
- Xóa rule: Port 3000, 8080, 5000
- Chỉ giữ: 22 (SSH), 80 (HTTP), 443 (HTTPS)

---

## 📊 Monitoring & Performance

### Setup CloudWatch (tùy chọn)
```bash
# Cài CloudWatch agent
wget https://s3.amazonaws.com/amazoncloudwatch-agent/ubuntu/amd64/latest/amazon-cloudwatch-agent.deb
sudo dpkg -i amazon-cloudwatch-agent.deb
```

### Setup alerts
- AWS SNS: Tạo topic để nhận email khi CPU/RAM cao
- CloudWatch Alarms: StatusCheckFailed, CPUUtilization > 80%

---

## 💰 Chi phí ước tính (AWS Pricing)

### Free Tier (12 tháng đầu):
- t2.micro: 750 giờ/tháng FREE
- 30 GB EBS: FREE
- 15 GB bandwidth: FREE

### Sau Free Tier (us-east-1):
- t3.small: ~$15/tháng
- 20 GB EBS: ~$2/tháng
- Bandwidth: $0.09/GB
- **Tổng**: ~$20-30/tháng

> **Tip**: Dùng AWS Cost Explorer để theo dõi chi phí thực tế.

---

## 🐛 Troubleshooting

### Không kết nối được SSH
- Kiểm tra Security Group có allow port 22 với IP của bạn
- Kiểm tra key file permission: `chmod 400 quiz-app-key.pem`
- Thử IP public mới nhất trong EC2 Console

### Docker build lỗi
```bash
# Xóa cache và rebuild
docker system prune -a
cd /opt/quiz-app
docker-compose build --no-cache
```

### Database connection failed
```bash
# Xem logs postgres
docker-compose logs postgres

# Restart postgres
docker-compose restart postgres

# Kiểm tra .env có đúng password không
cat .env | grep DATABASE_PASSWORD
```

### SSL certificate lỗi
```bash
# Xem logs certbot
sudo certbot certificates

# Renew manual
sudo certbot renew --force-renewal

# Kiểm tra Nginx config
sudo nginx -t
```

### Hết dung lượng disk
```bash
# Xóa logs cũ
docker system prune -a --volumes

# Xóa images không dùng
docker image prune -a

# Resize EBS volume trong AWS Console
```

---

## 📞 Tài nguyên & Hỗ trợ

- **AWS EC2 Docs**: https://docs.aws.amazon.com/ec2/
- **Docker Docs**: https://docs.docker.com/
- **Let's Encrypt**: https://letsencrypt.org/
- **Nginx Docs**: https://nginx.org/en/docs/

---

## 🎉 Checklist Deploy

- [ ] Tạo EC2 instance với Ubuntu 22.04
- [ ] Cấu hình Security Group (ports: 22, 80, 443)
- [ ] SSH vào server thành công
- [ ] Chạy script `aws-ec2-setup.sh`
- [ ] Upload code lên `/opt/quiz-app`
- [ ] Tạo file `.env` và đổi password/JWT_SECRET
- [ ] Chạy script `aws-deploy.sh`
- [ ] Trỏ domain về EC2 IP
- [ ] Setup Nginx với `aws-nginx-config.sh`
- [ ] Cài SSL với Certbot
- [ ] Tạo tài khoản admin
- [ ] Test tất cả tính năng
- [ ] Setup backup tự động
- [ ] Bật monitoring/alerts

---

**Chúc mừng! Bạn đã deploy thành công Quiz App lên AWS EC2!** 🎉

Ứng dụng của bạn giờ đã sẵn sàng phục vụ trên internet với HTTPS, auto-restart, và scalable architecture!

