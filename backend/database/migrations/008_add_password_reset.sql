-- Tạo bảng password_resets để lưu token reset password
CREATE TABLE IF NOT EXISTS password_resets (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tạo index
CREATE INDEX idx_password_resets_token ON password_resets(token);
CREATE INDEX idx_password_resets_user_id ON password_resets(user_id);
CREATE INDEX idx_password_resets_expires_at ON password_resets(expires_at);

-- Comment
COMMENT ON TABLE password_resets IS 'Bảng lưu token reset password';
COMMENT ON COLUMN password_resets.token IS 'Token để reset password';
COMMENT ON COLUMN password_resets.expires_at IS 'Thời gian hết hạn của token';
COMMENT ON COLUMN password_resets.used IS 'Token đã được sử dụng chưa';

