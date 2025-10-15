-- Tạo bảng leaderboards
CREATE TABLE IF NOT EXISTS leaderboards (
    id SERIAL PRIMARY KEY,
    session_id INTEGER REFERENCES quiz_sessions(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    total_points INTEGER DEFAULT 0,
    correct_answers INTEGER DEFAULT 0,
    total_questions INTEGER DEFAULT 0,
    rank INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tạo index
CREATE INDEX idx_leaderboards_session_id ON leaderboards(session_id);
CREATE INDEX idx_leaderboards_user_id ON leaderboards(user_id);
CREATE INDEX idx_leaderboards_rank ON leaderboards(rank);

-- Constraint để đảm bảo mỗi user chỉ có 1 record trong leaderboard cho mỗi phiên
CREATE UNIQUE INDEX idx_unique_user_session_leaderboard 
ON leaderboards(session_id, user_id);

-- Comment
COMMENT ON TABLE leaderboards IS 'Bảng xếp hạng người dùng';
COMMENT ON COLUMN leaderboards.rank IS 'Thứ hạng trong bảng xếp hạng';

