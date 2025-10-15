-- Tạo bảng quiz_sessions
CREATE TABLE IF NOT EXISTS quiz_sessions (
    id SERIAL PRIMARY KEY,
    topic_id INTEGER REFERENCES topics(id) ON DELETE SET NULL,
    admin_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    session_code VARCHAR(10) UNIQUE NOT NULL,
    status VARCHAR(20) DEFAULT 'waiting' CHECK (status IN ('waiting', 'active', 'completed')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    started_at TIMESTAMP,
    ended_at TIMESTAMP
);

-- Tạo index
CREATE INDEX idx_quiz_sessions_session_code ON quiz_sessions(session_code);
CREATE INDEX idx_quiz_sessions_status ON quiz_sessions(status);
CREATE INDEX idx_quiz_sessions_admin_id ON quiz_sessions(admin_id);
CREATE INDEX idx_quiz_sessions_topic_id ON quiz_sessions(topic_id);

-- Comment
COMMENT ON TABLE quiz_sessions IS 'Bảng lưu các phiên quiz';
COMMENT ON COLUMN quiz_sessions.session_code IS 'Mã phiên để người dùng tham gia';
COMMENT ON COLUMN quiz_sessions.status IS 'Trạng thái: waiting, active, completed';

