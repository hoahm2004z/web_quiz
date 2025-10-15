-- Tạo bảng answers
CREATE TABLE IF NOT EXISTS answers (
    id SERIAL PRIMARY KEY,
    question_id INTEGER REFERENCES questions(id) ON DELETE CASCADE,
    answer_text TEXT NOT NULL,
    answer_audio_url VARCHAR(255),
    is_correct BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tạo index
CREATE INDEX idx_answers_question_id ON answers(question_id);
CREATE INDEX idx_answers_is_correct ON answers(is_correct);

-- Comment
COMMENT ON TABLE answers IS 'Bảng lưu các câu trả lời cho câu hỏi';
COMMENT ON COLUMN answers.is_correct IS 'Đánh dấu câu trả lời đúng';

