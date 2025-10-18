const { query, getClient } = require('../config/database');
const logger = require('../utils/logger');

/**
 * Tạo mã session ngẫu nhiên
 */
const generateSessionCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
};

/**
 * Tạo phiên quiz mới (Admin only)
 */
const createQuizSession = async (req, res, next) => {
    try {
        const { topic_id } = req.body;
        const adminId = req.user.id;
        
        // Tạo session code unique
        let sessionCode;
        let isUnique = false;
        
        while (!isUnique) {
            sessionCode = generateSessionCode();
            const check = await query('SELECT id FROM quiz_sessions WHERE session_code = $1', [sessionCode]);
            if (check.rows.length === 0) {
                isUnique = true;
            }
        }
        
        const result = await query(`
            INSERT INTO quiz_sessions (topic_id, admin_id, session_code, status)
            VALUES ($1, $2, $3, 'waiting')
            RETURNING *
        `, [topic_id, adminId, sessionCode]);
        
        logger.success(`Quiz session created: ${sessionCode} by admin ${req.user.username}`);
        
        res.status(201).json({
            success: true,
            message: 'Tạo phiên quiz thành công',
            session: result.rows[0]
        });
    } catch (error) {
        logger.error('Create quiz session error:', error);
        next(error);
    }
};

/**
 * Bắt đầu quiz (Admin only)
 */
const startQuizSession = async (req, res, next) => {
    try {
        const { sessionId } = req.params;
        
        const result = await query(`
            UPDATE quiz_sessions
            SET status = 'active', started_at = CURRENT_TIMESTAMP
            WHERE id = $1 AND admin_id = $2
            RETURNING *
        `, [sessionId, req.user.id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy phiên quiz hoặc bạn không có quyền'
            });
        }
        
        logger.success(`Quiz session started: ${sessionId}`);
        
        res.json({
            success: true,
            message: 'Bắt đầu quiz thành công',
            session: result.rows[0]
        });
    } catch (error) {
        logger.error('Start quiz session error:', error);
        next(error);
    }
};

/**
 * Kết thúc quiz (Admin only)
 */
const endQuizSession = async (req, res, next) => {
    const client = await getClient();
    
    try {
        const { sessionId } = req.params;
        
        await client.query('BEGIN');
        
        // Cập nhật status
        const sessionResult = await client.query(`
            UPDATE quiz_sessions
            SET status = 'completed', ended_at = CURRENT_TIMESTAMP
            WHERE id = $1 AND admin_id = $2
            RETURNING *
        `, [sessionId, req.user.id]);
        
        if (sessionResult.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy phiên quiz hoặc bạn không có quyền'
            });
        }
        
        // Tính toán và cập nhật leaderboard
        await client.query(`
            INSERT INTO leaderboards (session_id, user_id, total_points, correct_answers, total_questions)
            SELECT 
                ua.session_id,
                ua.user_id,
                COALESCE(SUM(ua.points_earned), 0) as total_points,
                COUNT(CASE WHEN ua.is_correct = true THEN 1 END) as correct_answers,
                COUNT(*) as total_questions
            FROM user_answers ua
            WHERE ua.session_id = $1
            GROUP BY ua.session_id, ua.user_id
            ON CONFLICT (session_id, user_id) 
            DO UPDATE SET
                total_points = EXCLUDED.total_points,
                correct_answers = EXCLUDED.correct_answers,
                total_questions = EXCLUDED.total_questions
        `, [sessionId]);
        
        // Cập nhật rank
        await client.query(`
            UPDATE leaderboards
            SET rank = subquery.rank
            FROM (
                SELECT id, ROW_NUMBER() OVER (ORDER BY total_points DESC, created_at ASC) as rank
                FROM leaderboards
                WHERE session_id = $1
            ) as subquery
            WHERE leaderboards.id = subquery.id
        `, [sessionId]);
        
        await client.query('COMMIT');
        
        logger.success(`Quiz session ended: ${sessionId}`);
        
        res.json({
            success: true,
            message: 'Kết thúc quiz thành công',
            session: sessionResult.rows[0]
        });
    } catch (error) {
        await client.query('ROLLBACK');
        logger.error('End quiz session error:', error);
        next(error);
    } finally {
        client.release();
    }
};

/**
 * Tham gia quiz (User)
 */
const joinQuizSession = async (req, res, next) => {
    try {
        const { session_code } = req.body;
        
        const result = await query(`
            SELECT qs.*, t.name as topic_name
            FROM quiz_sessions qs
            LEFT JOIN topics t ON qs.topic_id = t.id
            WHERE qs.session_code = $1
        `, [session_code]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy phiên quiz với mã này'
            });
        }
        
        const session = result.rows[0];
        
        if (session.status === 'completed') {
            return res.status(400).json({
                success: false,
                message: 'Phiên quiz đã kết thúc'
            });
        }
        
        logger.info(`User ${req.user.username} joined session ${session_code}`);
        
        res.json({
            success: true,
            message: 'Tham gia phiên quiz thành công',
            session: session
        });
    } catch (error) {
        logger.error('Join quiz session error:', error);
        next(error);
    }
};

/**
 * Gửi câu trả lời (User)
 */
const submitAnswer = async (req, res, next) => {
    try {
        const { sessionId } = req.params;
        const { question_id, answer_id, time_taken } = req.body;
        const userId = req.user.id;
        
        // Kiểm tra session còn active không
        const sessionCheck = await query(
            'SELECT status FROM quiz_sessions WHERE id = $1',
            [sessionId]
        );
        
        if (sessionCheck.rows.length === 0 || sessionCheck.rows[0].status !== 'active') {
            return res.status(400).json({
                success: false,
                message: 'Phiên quiz không còn hoạt động'
            });
        }
        
        // Kiểm tra câu trả lời đúng hay sai
        const answerCheck = await query(`
            SELECT a.is_correct, q.points
            FROM answers a
            JOIN questions q ON a.question_id = q.id
            WHERE a.id = $1 AND a.question_id = $2
        `, [answer_id, question_id]);
        
        if (answerCheck.rows.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Câu trả lời không hợp lệ'
            });
        }
        
        const { is_correct, points } = answerCheck.rows[0];
        const pointsEarned = is_correct ? points : 0;
        
        // Lưu câu trả lời
        const result = await query(`
            INSERT INTO user_answers (session_id, user_id, question_id, answer_id, is_correct, time_taken, points_earned)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *
        `, [sessionId, userId, question_id, answer_id, is_correct, time_taken, pointsEarned]);
        
        logger.info(`User ${req.user.username} answered question ${question_id}: ${is_correct ? 'correct' : 'wrong'}`);
        
        res.json({
            success: true,
            message: 'Đã ghi nhận câu trả lời',
            result: {
                is_correct: is_correct,
                points_earned: pointsEarned,
                answer: result.rows[0]
            }
        });
    } catch (error) {
        if (error.code === '23505') { // Unique violation - user đã trả lời câu này rồi
            return res.status(400).json({
                success: false,
                message: 'Bạn đã trả lời câu hỏi này rồi'
            });
        }
        logger.error('Submit answer error:', error);
        next(error);
    }
};

/**
 * Lấy thông tin phiên quiz
 */
const getQuizSession = async (req, res, next) => {
    try {
        const { sessionId } = req.params;
        
        const result = await query(`
            SELECT qs.*, t.name as topic_name, u.username as admin_username
            FROM quiz_sessions qs
            LEFT JOIN topics t ON qs.topic_id = t.id
            LEFT JOIN users u ON qs.admin_id = u.id
            WHERE qs.id = $1
        `, [sessionId]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy phiên quiz'
            });
        }
        
        const session = result.rows[0];

        // Lấy tất cả câu hỏi thuộc chủ đề của session này
        const questionsResult = await query(`
            SELECT 
                q.*,
                json_agg(
                    json_build_object(
                        'id', a.id,
                        'answer_text', a.answer_text,
                        'is_correct', a.is_correct,
                        'answer_audio_url', a.answer_audio_url
                    ) ORDER BY a.id
                ) FILTER (WHERE a.id IS NOT NULL) as answers
            FROM questions q
            LEFT JOIN answers a ON a.question_id = q.id
            WHERE q.topic_id = $1
            GROUP BY q.id
        `, [session.topic_id]);

        res.json({
            success: true,
            session: session,
            questions: questionsResult.rows
        });
    } catch (error) {
        logger.error('Get quiz session error:', error);
        next(error);
    }
};

module.exports = {
    createQuizSession,
    startQuizSession,
    endQuizSession,
    joinQuizSession,
    submitAnswer,
    getQuizSession
};

