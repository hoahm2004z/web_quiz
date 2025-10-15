-- Thêm dữ liệu mẫu cho bảng users
-- Lưu ý: Password đã được hash bằng bcrypt (password gốc: "123456")

INSERT INTO users (username, email, password, role) VALUES
('admin', 'admin@quiz.com', '$2b$10$YourHashedPasswordHere', 'admin'),
('user1', 'user1@quiz.com', '$2b$10$YourHashedPasswordHere', 'user'),
('user2', 'user2@quiz.com', '$2b$10$YourHashedPasswordHere', 'user')
ON CONFLICT (username) DO NOTHING;

-- Lưu ý: Bạn cần chạy script hash password trước khi insert dữ liệu thực

