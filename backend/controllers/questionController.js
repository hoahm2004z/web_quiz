const { query, getClient } = require('../config/database');
const logger = require('../utils/logger');
const ttsService = require('../services/ttsService');

/**
 * Lấy câu hỏi theo chủ đề
 */
const getQuestionsByTopic = async (req, res, next) => {
    try {
        const { topicId } = req.params;
        
        // Lấy câu hỏi
        const questionsResult = await query(`
            SELECT q.*, 
                   json_agg(
                       json_build_object(
                           'id', a.id,
                           'answer_text', a.answer_text,
                           'answer_audio_url', a.answer_audio_url,
                           'is_correct', a.is_correct
                       ) ORDER BY a.id
                   ) as answers
            FROM questions q
            LEFT JOIN answers a ON a.question_id = q.id
            WHERE q.topic_id = $1
            GROUP BY q.id
            ORDER BY q.created_at DESC
        `, [topicId]);
        
        res.json({
            success: true,
            questions: questionsResult.rows
        });
    } catch (error) {
        logger.error('Get questions by topic error:', error);
        next(error);
    }
};

/**
 * Lấy chi tiết một câu hỏi
 */
const getQuestionById = async (req, res, next) => {
    try {
        const { id } = req.params;
        
        const result = await query(`
            SELECT q.*, 
                   json_agg(
                       json_build_object(
                           'id', a.id,
                           'answer_text', a.answer_text,
                           'answer_audio_url', a.answer_audio_url,
                           'is_correct', a.is_correct
                       ) ORDER BY a.id
                   ) as answers
            FROM questions q
            LEFT JOIN answers a ON a.question_id = q.id
            WHERE q.id = $1
            GROUP BY q.id
        `, [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy câu hỏi'
            });
        }
        
        res.json({
            success: true,
            question: result.rows[0]
        });
    } catch (error) {
        logger.error('Get question by id error:', error);
        next(error);
    }
};

/**
 * Tạo câu hỏi mới (Admin only)
 */
const createQuestion = async (req, res, next) => {
    const client = await getClient();
    
    try {
        const {
            topic_id,
            question_text,
            difficulty = 'medium',
            points = 10,
            time_limit = 30,
            answers,
            generate_audio = false
        } = req.body;
        
        await client.query('BEGIN');
        
        // Tạo audio cho câu hỏi nếu cần
        let questionAudioUrl = null;
        if (generate_audio) {
            try {
                const audioResult = await ttsService.generateQuestionAudio(question_text);
                questionAudioUrl = audioResult.audio_url;
            } catch (error) {
                logger.warning('Failed to generate question audio:', error.message);
            }
        }
        
        // Insert câu hỏi
        const questionResult = await client.query(`
            INSERT INTO questions (topic_id, question_text, question_audio_url, difficulty, points, time_limit, created_by)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *
        `, [topic_id, question_text, questionAudioUrl, difficulty, points, time_limit, req.user.id]);
        
        const question = questionResult.rows[0];
        
        // Insert câu trả lời
        const answersData = [];
        for (const answer of answers) {
            let answerAudioUrl = null;
            if (generate_audio) {
                try {
                    const audioResult = await ttsService.generateAnswerAudio(answer.answer_text);
                    answerAudioUrl = audioResult.audio_url;
                } catch (error) {
                    logger.warning('Failed to generate answer audio:', error.message);
                }
            }
            
            const answerResult = await client.query(`
                INSERT INTO answers (question_id, answer_text, answer_audio_url, is_correct)
                VALUES ($1, $2, $3, $4)
                RETURNING *
            `, [question.id, answer.answer_text, answerAudioUrl, answer.is_correct || false]);
            
            answersData.push(answerResult.rows[0]);
        }
        
        await client.query('COMMIT');
        
        logger.success(`Question created: ${question.id} by user ${req.user.username}`);
        
        res.status(201).json({
            success: true,
            message: 'Tạo câu hỏi thành công',
            question: {
                ...question,
                answers: answersData
            }
        });
    } catch (error) {
        await client.query('ROLLBACK');
        logger.error('Create question error:', error);
        next(error);
    } finally {
        client.release();
    }
};

/**
 * Cập nhật câu hỏi (Admin only)
 */
const updateQuestion = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { question_text, difficulty, points, time_limit } = req.body;
        
        const result = await query(`
            UPDATE questions
            SET question_text = COALESCE($1, question_text),
                difficulty = COALESCE($2, difficulty),
                points = COALESCE($3, points),
                time_limit = COALESCE($4, time_limit)
            WHERE id = $5
            RETURNING *
        `, [question_text, difficulty, points, time_limit, id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy câu hỏi'
            });
        }
        
        logger.success(`Question updated: ${id}`);
        
        res.json({
            success: true,
            message: 'Cập nhật câu hỏi thành công',
            question: result.rows[0]
        });
    } catch (error) {
        logger.error('Update question error:', error);
        next(error);
    }
};

/**
 * Xóa câu hỏi (Admin only)
 */
const deleteQuestion = async (req, res, next) => {
    try {
        const { id } = req.params;
        
        const result = await query('DELETE FROM questions WHERE id = $1 RETURNING id', [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy câu hỏi'
            });
        }
        
        logger.success(`Question deleted: ${id}`);
        
        res.json({
            success: true,
            message: 'Xóa câu hỏi thành công'
        });
    } catch (error) {
        logger.error('Delete question error:', error);
        next(error);
    }
};

module.exports = {
    getQuestionsByTopic,
    getQuestionById,
    createQuestion,
    updateQuestion,
    deleteQuestion
};

