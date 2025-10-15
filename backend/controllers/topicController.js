const { query } = require('../config/database');
const logger = require('../utils/logger');

/**
 * Lấy tất cả chủ đề
 */
const getAllTopics = async (req, res, next) => {
    try {
        const result = await query(`
            SELECT t.*, u.username as created_by_username
            FROM topics t
            LEFT JOIN users u ON t.created_by = u.id
            ORDER BY t.created_at DESC
        `);
        
        res.json({
            success: true,
            topics: result.rows
        });
    } catch (error) {
        logger.error('Get all topics error:', error);
        next(error);
    }
};

/**
 * Lấy chi tiết một chủ đề
 */
const getTopicById = async (req, res, next) => {
    try {
        const { id } = req.params;
        
        const result = await query(`
            SELECT t.*, u.username as created_by_username,
                   COUNT(q.id) as total_questions
            FROM topics t
            LEFT JOIN users u ON t.created_by = u.id
            LEFT JOIN questions q ON q.topic_id = t.id
            WHERE t.id = $1
            GROUP BY t.id, u.username
        `, [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy chủ đề'
            });
        }
        
        res.json({
            success: true,
            topic: result.rows[0]
        });
    } catch (error) {
        logger.error('Get topic by id error:', error);
        next(error);
    }
};

/**
 * Tạo chủ đề mới (Admin only)
 */
const createTopic = async (req, res, next) => {
    try {
        const { name, description } = req.body;
        const createdBy = req.user.id;
        
        if (!name || name.trim() === '') {
            return res.status(400).json({
                success: false,
                message: 'Tên chủ đề là bắt buộc'
            });
        }
        
        const result = await query(`
            INSERT INTO topics (name, description, created_by)
            VALUES ($1, $2, $3)
            RETURNING *
        `, [name, description, createdBy]);
        
        logger.success(`Topic created: ${name} by user ${req.user.username}`);
        
        res.status(201).json({
            success: true,
            message: 'Tạo chủ đề thành công',
            topic: result.rows[0]
        });
    } catch (error) {
        logger.error('Create topic error:', error);
        next(error);
    }
};

/**
 * Cập nhật chủ đề (Admin only)
 */
const updateTopic = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, description } = req.body;
        
        const result = await query(`
            UPDATE topics
            SET name = COALESCE($1, name),
                description = COALESCE($2, description)
            WHERE id = $3
            RETURNING *
        `, [name, description, id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy chủ đề'
            });
        }
        
        logger.success(`Topic updated: ${id}`);
        
        res.json({
            success: true,
            message: 'Cập nhật chủ đề thành công',
            topic: result.rows[0]
        });
    } catch (error) {
        logger.error('Update topic error:', error);
        next(error);
    }
};

/**
 * Xóa chủ đề (Admin only)
 */
const deleteTopic = async (req, res, next) => {
    try {
        const { id } = req.params;
        
        const result = await query('DELETE FROM topics WHERE id = $1 RETURNING id', [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy chủ đề'
            });
        }
        
        logger.success(`Topic deleted: ${id}`);
        
        res.json({
            success: true,
            message: 'Xóa chủ đề thành công'
        });
    } catch (error) {
        logger.error('Delete topic error:', error);
        next(error);
    }
};

module.exports = {
    getAllTopics,
    getTopicById,
    createTopic,
    updateTopic,
    deleteTopic
};

