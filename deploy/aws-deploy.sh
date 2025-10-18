#!/bin/bash
# AWS Deployment Script
# Run this from /opt/quiz-app directory

set -e

echo "================================================"
echo "   DEPLOYING QUIZ APP ON AWS EC2"
echo "================================================"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "[ERROR] File .env not found!"
    echo "Please create .env file first:"
    echo "  cp .env.docker .env"
    echo "  nano .env"
    echo ""
    echo "Don't forget to change:"
    echo "  - DATABASE_PASSWORD"
    echo "  - JWT_SECRET"
    exit 1
fi

# Get public IP
PUBLIC_IP=$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4)
echo "Your EC2 Public IP: $PUBLIC_IP"
echo ""

# Stop old containers if any
echo "[1/5] Stopping old containers..."
docker-compose down || true

# Pull latest code (if using git)
if [ -d .git ]; then
    echo "[2/5] Pulling latest code..."
    git pull
else
    echo "[2/5] Skipping git pull (not a git repository)"
fi

# Build images
echo "[3/5] Building Docker images..."
docker-compose build --no-cache

# Start containers
echo "[4/5] Starting containers..."
docker-compose up -d

# Wait for services to be ready
echo "[5/5] Waiting for services to start..."
sleep 15

# Run migrations
echo "Running database migrations..."
docker-compose exec -T backend npm run migrate up || echo "Migration might have already run"

# Show status
echo ""
echo "================================================"
echo "   DEPLOYMENT STATUS"
echo "================================================"
docker-compose ps
echo ""

# Check health
echo "================================================"
echo "   HEALTH CHECKS"
echo "================================================"
echo -n "Backend: "
curl -s http://localhost:3000/health && echo "" || echo "FAILED"
echo -n "TTS: "
curl -s http://localhost:5000/health && echo "" || echo "FAILED"
echo -n "Frontend: "
curl -s http://localhost:8080/health && echo "" || echo "FAILED"
echo ""

echo "================================================"
echo "   DEPLOYMENT COMPLETED!"
echo "================================================"
echo ""
echo "Access your app:"
echo "  - Direct IP: http://$PUBLIC_IP:8080/frontend/pages/index.html"
echo "  - After Nginx setup: http://your-domain.com"
echo ""
echo "Next steps:"
echo "  1. Configure domain DNS to point to: $PUBLIC_IP"
echo "  2. Run: sudo ./deploy/aws-nginx-config.sh your-domain.com"
echo "  3. Setup SSL: sudo certbot --nginx -d your-domain.com"
echo ""

