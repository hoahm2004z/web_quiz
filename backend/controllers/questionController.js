const { query, getClient } = require('../config/database');
const logger = require('../utils/logger');
const ttsService = require('../services/ttsService');

/**
 * Lấy tất cả câu hỏi (Admin only)
 */
const getAllQuestions = async (req, res, next) => {
    try {
        const result = await query(`
            SELECT 
                q.*, 
                t.name as topic_name,
                json_agg(
                    json_build_object(
                        'id', a.id,
                        'answer_text', a.answer_text,
                        'is_correct', a.is_correct
                    ) ORDER BY a.id
                ) filter (where a.id is not null) as answers
            FROM questions q
            JOIN topics t ON q.topic_id = t.id
            LEFT JOIN answers a ON a.question_id = q.id
            GROUP BY q.id, t.name
            ORDER BY q.created_at DESC
        `);
        
        res.json({
            success: true,
            questions: result.rows
        });
    } catch (error) {
        logger.error('Get all questions error:', error);
        next(error);
    }
};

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
            explanation, // <--- Thêm explanation
            difficulty = 'medium',
            points = 10,
            time_limit = 30,
            answers,
            generate_audio = false
        } = req.body;
        
        await client.query('BEGIN');
        
        // --- 1. Tạo Audio (nếu cần) ---
        let questionAudioUrl = null;
        let explanationAudioUrl = null;

        if (generate_audio) {
            // Tạo audio cho câu hỏi
            if (question_text) {
                try {
                    const audioResult = await ttsService.generateAudio(question_text, 'question');
                    questionAudioUrl = audioResult.audio_url;
                } catch (error) {
                    logger.warning(`Failed to generate audio for question text: ${error.message}`);
                }
            }
            // Tạo audio cho phần giải thích
            if (explanation) {
                try {
                    const audioResult = await ttsService.generateAudio(explanation, 'explanation');
                    explanationAudioUrl = audioResult.audio_url;
                } catch (error) {
                    logger.warning(`Failed to generate audio for explanation: ${error.message}`);
                }
            }
        }
        
        // --- 2. Insert câu hỏi vào DB ---
        const questionResult = await client.query(`
            INSERT INTO questions (topic_id, question_text, explanation, question_audio_url, explanation_audio_url, difficulty, points, time_limit, created_by)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING *
        `, [topic_id, question_text, explanation, questionAudioUrl, explanationAudioUrl, difficulty, points, time_limit, req.user.id]);
        
        const question = questionResult.rows[0];
        
        // --- 3. Insert các câu trả lời và tạo audio cho chúng ---
        const answersData = [];
        if (answers && Array.isArray(answers)) {
            for (const answer of answers) {
                let answerAudioUrl = null;
                if (generate_audio && answer.answer_text) {
                    try {
                        const audioResult = await ttsService.generateAudio(answer.answer_text, 'answer');
                        answerAudioUrl = audioResult.audio_url;
                    } catch (error) {
                        logger.warning(`Failed to generate audio for answer: ${error.message}`);
                    }
                }
                
                const answerResult = await client.query(`
                    INSERT INTO answers (question_id, answer_text, answer_audio_url, is_correct)
                    VALUES ($1, $2, $3, $4)
                    RETURNING *
                `, [question.id, answer.answer_text, answerAudioUrl, answer.is_correct || false]);
                
                answersData.push(answerResult.rows[0]);
            }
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
 * Tạo hàng loạt câu hỏi (Admin only)
 */
const createBulkQuestions = async (req, res, next) => {
    const { topic_id, questions, generate_audio = true } = req.body;
    
    if (!topic_id || !questions || !Array.isArray(questions) || questions.length === 0) {
        return res.status(400).json({
            success: false,
            message: 'Dữ liệu không hợp lệ. Cần có topic_id và một mảng questions.'
        });
    }

    const client = await getClient();

    try {
        await client.query('BEGIN');
        
        let createdCount = 0;
        const createdQuestions = [];

        for (const q of questions) {
            // Validate question structure
            if (!q.question || !q.options || !q.answer || q.options.length < 2) {
                // Skip invalid questions in bulk import, or throw an error
                logger.warning('Skipping invalid question object in bulk import:', q);
                continue;
            }

            // --- Tạo Audio (nếu cần) ---
            let questionAudioUrl = null;
            let explanationAudioUrl = null;

            if (generate_audio) {
                // Tạo audio cho câu hỏi
                if (q.question) {
                    try {
                        const audioResult = await ttsService.generateAudio(q.question, 'question');
                        questionAudioUrl = audioResult.audio_url;
                    } catch (error) {
                        logger.warning(`Failed to generate audio for question text: ${error.message}`);
                    }
                }
                // Tạo audio cho phần giải thích
                if (q.explanation) {
                    try {
                        const audioResult = await ttsService.generateAudio(q.explanation, 'explanation');
                        explanationAudioUrl = audioResult.audio_url;
                    } catch (error) {
                        logger.warning(`Failed to generate audio for explanation: ${error.message}`);
                    }
                }
            }

            // Insert question với audio URLs
            const questionResult = await client.query(`
                INSERT INTO questions (topic_id, question_text, explanation, question_audio_url, explanation_audio_url, created_by)
                VALUES ($1, $2, $3, $4, $5, $6)
                RETURNING *
            `, [topic_id, q.question, q.explanation || null, questionAudioUrl, explanationAudioUrl, req.user.id]);
            
            const newQuestion = questionResult.rows[0];

            // Map answer character ('A', 'B', ..) to index (0, 1, ..)
            const correctIndex = q.answer.toUpperCase().charCodeAt(0) - 65; // 'A' -> 0, 'B' -> 1

            // Insert answers với audio
            for (let i = 0; i < q.options.length; i++) {
                const optionText = q.options[i].substring(q.options[i].indexOf('.') + 1).trim();
                const isCorrect = (i === correctIndex);

                let answerAudioUrl = null;
                if (generate_audio && optionText) {
                    try {
                        const audioResult = await ttsService.generateAudio(optionText, 'answer');
                        answerAudioUrl = audioResult.audio_url;
                    } catch (error) {
                        logger.warning(`Failed to generate audio for answer: ${error.message}`);
                    }
                }

                await client.query(`
                    INSERT INTO answers (question_id, answer_text, answer_audio_url, is_correct)
                    VALUES ($1, $2, $3, $4)
                `, [newQuestion.id, optionText, answerAudioUrl, isCorrect]);
            }
            
            createdCount++;
            createdQuestions.push(newQuestion);
        }

        await client.query('COMMIT');
        
        logger.success(`${createdCount} questions bulk-imported for topic ${topic_id} by user ${req.user.username}`);
        
        res.status(201).json({
            success: true,
            message: `Tạo thành công ${createdCount}/${questions.length} câu hỏi (với audio).`,
            created_count: createdCount,
            total_received: questions.length,
        });

    } catch (error) {
        await client.query('ROLLBACK');
        logger.error('Bulk create questions error:', error);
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
        const { question_text, explanation, difficulty, points, time_limit } = req.body;
        
        const result = await query(`
            UPDATE questions
            SET question_text = COALESCE($1, question_text),
                explanation = COALESCE($2, explanation),
                difficulty = COALESCE($3, difficulty),
                points = COALESCE($4, points),
                time_limit = COALESCE($5, time_limit)
            WHERE id = $6
            RETURNING *
        `, [question_text, explanation, difficulty, points, time_limit, id]);
        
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
    getAllQuestions,
    getQuestionsByTopic,
    getQuestionById,
    createQuestion,
    updateQuestion,
    deleteQuestion,
    createBulkQuestions
};

