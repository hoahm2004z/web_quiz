#!/bin/bash
# AWS EC2 Setup Script for Quiz App
# Run this script on your EC2 instance after first login

set -e

echo "================================================"
echo "   AWS EC2 SETUP - QUIZ APP"
echo "================================================"
echo ""

# Update system
echo "[1/8] Updating system packages..."
sudo apt-get update
sudo apt-get upgrade -y

# Install Docker
echo "[2/8] Installing Docker..."
if ! command -v docker &> /dev/null; then
    curl -fsSL https://get.docker.com -o get-docker.sh
    sudo sh get-docker.sh
    sudo usermod -aG docker ubuntu
    rm get-docker.sh
    echo "Docker installed successfully"
else
    echo "Docker already installed"
fi

# Install Docker Compose
echo "[3/8] Installing Docker Compose..."
if ! command -v docker-compose &> /dev/null; then
    sudo apt-get install docker-compose-plugin -y
    echo "Docker Compose installed successfully"
else
    echo "Docker Compose already installed"
fi

# Install Git (if needed)
echo "[4/8] Installing Git..."
sudo apt-get install git -y

# Create application directory
echo "[5/8] Creating application directory..."
sudo mkdir -p /opt/quiz-app
sudo chown ubuntu:ubuntu /opt/quiz-app

# Install Nginx as reverse proxy
echo "[6/8] Installing Nginx..."
sudo apt-get install nginx -y
sudo systemctl enable nginx
sudo systemctl start nginx

# Install Certbot for SSL
echo "[7/8] Installing Certbot for SSL..."
sudo snap install core
sudo snap refresh core
sudo snap install --classic certbot
sudo ln -sf /snap/bin/certbot /usr/bin/certbot

# Configure firewall (UFW)
echo "[8/8] Configuring firewall..."
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw --force enable

echo ""
echo "================================================"
echo "   SETUP COMPLETED!"
echo "================================================"
echo ""
echo "Next steps:"
echo "1. Logout and login again (to apply docker group)"
echo "2. Upload your project code to /opt/quiz-app"
echo "3. Run: cd /opt/quiz-app && ./deploy/aws-deploy.sh"
echo ""

