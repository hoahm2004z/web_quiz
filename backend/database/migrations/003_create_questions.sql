-- Tạo bảng questions
CREATE TABLE IF NOT EXISTS questions (
    id SERIAL PRIMARY KEY,
    topic_id INTEGER REFERENCES topics(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    question_audio_url VARCHAR(255),
    difficulty VARCHAR(20) DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
    points INTEGER DEFAULT 10,
    time_limit INTEGER DEFAULT 30,
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tạo index
CREATE INDEX idx_questions_topic_id ON questions(topic_id);
CREATE INDEX idx_questions_created_by ON questions(created_by);
CREATE INDEX idx_questions_difficulty ON questions(difficulty);

-- Tạo trigger để tự động cập nhật updated_at
CREATE TRIGGER update_questions_updated_at BEFORE UPDATE ON questions
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Comment
COMMENT ON TABLE questions IS 'Bảng lưu câu hỏi trắc nghiệm';
COMMENT ON COLUMN questions.time_limit IS 'Thời gian giới hạn (giây)';
COMMENT ON COLUMN questions.points IS 'Điểm số cho câu hỏi';

