#!/bin/bash
# Nginx Configuration Script for AWS EC2
# Usage: sudo ./aws-nginx-config.sh your-domain.com

if [ -z "$1" ]; then
    echo "Usage: sudo $0 your-domain.com"
    exit 1
fi

DOMAIN=$1
CONFIG_FILE="/etc/nginx/sites-available/quiz-app"

echo "================================================"
echo "   CONFIGURING NGINX FOR: $DOMAIN"
echo "================================================"
echo ""

# Create Nginx config
cat > $CONFIG_FILE << 'EOF'
# Upstream definitions
upstream backend_api {
    server 127.0.0.1:3000;
    keepalive 32;
}

upstream frontend_app {
    server 127.0.0.1:8080;
    keepalive 32;
}

# Rate limiting
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
limit_req_zone $binary_remote_addr zone=auth_limit:10m rate=5r/s;

# HTTP Server (will be upgraded to HTTPS by Certbot)
server {
    listen 80;
    listen [::]:80;
    server_name DOMAIN_PLACEHOLDER;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;

    # Logs
    access_log /var/log/nginx/quiz-app-access.log;
    error_log /var/log/nginx/quiz-app-error.log;

    # Max upload size (for future file uploads)
    client_max_body_size 10M;

    # Frontend - Proxy to Docker Nginx
    location / {
        proxy_pass http://frontend_app;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Backend API
    location /api/ {
        limit_req zone=api_limit burst=20 nodelay;
        
        proxy_pass http://backend_api/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # CORS headers
        add_header Access-Control-Allow-Origin * always;
        add_header Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS" always;
        add_header Access-Control-Allow-Headers "Authorization, Content-Type" always;
        
        # Handle preflight
        if ($request_method = 'OPTIONS') {
            return 204;
        }
    }

    # Auth endpoints - stricter rate limit
    location /api/auth/ {
        limit_req zone=auth_limit burst=10 nodelay;
        
        proxy_pass http://backend_api/api/auth/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Audio files - direct from backend
    location /uploads/ {
        proxy_pass http://backend_api/uploads/;
        proxy_http_version 1.1;
        
        # Cache audio files
        proxy_cache_valid 200 1d;
        expires 1d;
        add_header Cache-Control "public, immutable";
        add_header Access-Control-Allow-Origin * always;
    }

    # Health check (bypass proxy)
    location /health {
        access_log off;
        return 200 "OK\n";
        add_header Content-Type text/plain;
    }
}
EOF

# Replace domain placeholder
sed -i "s/DOMAIN_PLACEHOLDER/$DOMAIN/g" $CONFIG_FILE

# Enable site
ln -sf $CONFIG_FILE /etc/nginx/sites-enabled/quiz-app

# Remove default site
rm -f /etc/nginx/sites-enabled/default

# Test configuration
echo "Testing Nginx configuration..."
nginx -t

if [ $? -eq 0 ]; then
    echo "Configuration OK. Reloading Nginx..."
    systemctl reload nginx
    echo ""
    echo "================================================"
    echo "   NGINX CONFIGURED SUCCESSFULLY!"
    echo "================================================"
    echo ""
    echo "Your app is now accessible at: http://$DOMAIN"
    echo ""
    echo "To enable HTTPS (recommended):"
    echo "  sudo certbot --nginx -d $DOMAIN"
    echo ""
else
    echo "[ERROR] Nginx configuration test failed!"
    exit 1
fi

