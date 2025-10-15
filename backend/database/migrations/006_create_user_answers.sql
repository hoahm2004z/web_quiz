-- Tạo bảng user_answers
CREATE TABLE IF NOT EXISTS user_answers (
    id SERIAL PRIMARY KEY,
    session_id INTEGER REFERENCES quiz_sessions(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    question_id INTEGER REFERENCES questions(id) ON DELETE CASCADE,
    answer_id INTEGER REFERENCES answers(id) ON DELETE CASCADE,
    is_correct BOOLEAN,
    time_taken INTEGER,
    points_earned INTEGER DEFAULT 0,
    answered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tạo index
CREATE INDEX idx_user_answers_session_id ON user_answers(session_id);
CREATE INDEX idx_user_answers_user_id ON user_answers(user_id);
CREATE INDEX idx_user_answers_question_id ON user_answers(question_id);

-- Constraint để đảm bảo user chỉ trả lời 1 lần cho mỗi câu hỏi trong 1 phiên
CREATE UNIQUE INDEX idx_unique_user_question_session 
ON user_answers(session_id, user_id, question_id);

-- Comment
COMMENT ON TABLE user_answers IS 'Bảng lưu câu trả lời của người dùng';
COMMENT ON COLUMN user_answers.time_taken IS 'Thời gian trả lời (giây)';

