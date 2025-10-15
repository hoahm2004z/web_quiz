const { query } = require('../config/database');
const logger = require('../utils/logger');

/**
 * Lấy bảng xếp hạng theo phiên quiz
 */
const getLeaderboardBySession = async (req, res, next) => {
    try {
        const { sessionId } = req.params;
        
        const result = await query(`
            SELECT 
                l.*,
                u.username,
                ROUND((l.correct_answers::decimal / NULLIF(l.total_questions, 0)) * 100, 2) as accuracy_percentage
            FROM leaderboards l
            JOIN users u ON l.user_id = u.id
            WHERE l.session_id = $1
            ORDER BY l.rank ASC
        `, [sessionId]);
        
        res.json({
            success: true,
            leaderboard: result.rows
        });
    } catch (error) {
        logger.error('Get leaderboard by session error:', error);
        next(error);
    }
};

/**
 * Lấy bảng xếp hạng theo chủ đề (tổng hợp từ tất cả các phiên)
 */
const getLeaderboardByTopic = async (req, res, next) => {
    try {
        const { topicId } = req.params;
        
        const result = await query(`
            SELECT 
                u.id as user_id,
                u.username,
                COUNT(DISTINCT l.session_id) as sessions_played,
                SUM(l.total_points) as total_points,
                SUM(l.correct_answers) as total_correct,
                SUM(l.total_questions) as total_questions,
                ROUND((SUM(l.correct_answers)::decimal / NULLIF(SUM(l.total_questions), 0)) * 100, 2) as accuracy_percentage,
                ROW_NUMBER() OVER (ORDER BY SUM(l.total_points) DESC) as rank
            FROM leaderboards l
            JOIN quiz_sessions qs ON l.session_id = qs.id
            JOIN users u ON l.user_id = u.id
            WHERE qs.topic_id = $1
            GROUP BY u.id, u.username
            ORDER BY rank ASC
            LIMIT 100
        `, [topicId]);
        
        res.json({
            success: true,
            leaderboard: result.rows
        });
    } catch (error) {
        logger.error('Get leaderboard by topic error:', error);
        next(error);
    }
};

/**
 * Lấy top performers toàn hệ thống
 */
const getGlobalLeaderboard = async (req, res, next) => {
    try {
        const { limit = 50 } = req.query;
        
        const result = await query(`
            SELECT 
                u.id as user_id,
                u.username,
                COUNT(DISTINCT l.session_id) as sessions_played,
                SUM(l.total_points) as total_points,
                SUM(l.correct_answers) as total_correct,
                SUM(l.total_questions) as total_questions,
                ROUND((SUM(l.correct_answers)::decimal / NULLIF(SUM(l.total_questions), 0)) * 100, 2) as accuracy_percentage,
                ROW_NUMBER() OVER (ORDER BY SUM(l.total_points) DESC) as rank
            FROM leaderboards l
            JOIN users u ON l.user_id = u.id
            GROUP BY u.id, u.username
            ORDER BY rank ASC
            LIMIT $1
        `, [limit]);
        
        res.json({
            success: true,
            leaderboard: result.rows
        });
    } catch (error) {
        logger.error('Get global leaderboard error:', error);
        next(error);
    }
};

/**
 * Lấy thống kê cá nhân của user
 */
const getUserStats = async (req, res, next) => {
    try {
        const userId = req.user.id;
        
        const stats = await query(`
            SELECT 
                COUNT(DISTINCT l.session_id) as total_sessions,
                SUM(l.total_points) as total_points,
                SUM(l.correct_answers) as total_correct,
                SUM(l.total_questions) as total_questions,
                ROUND((SUM(l.correct_answers)::decimal / NULLIF(SUM(l.total_questions), 0)) * 100, 2) as accuracy_percentage,
                ROUND(AVG(l.total_points), 2) as avg_points_per_session
            FROM leaderboards l
            WHERE l.user_id = $1
        `, [userId]);
        
        const topicStats = await query(`
            SELECT 
                t.id as topic_id,
                t.name as topic_name,
                COUNT(DISTINCT l.session_id) as sessions_played,
                SUM(l.total_points) as total_points,
                ROUND((SUM(l.correct_answers)::decimal / NULLIF(SUM(l.total_questions), 0)) * 100, 2) as accuracy
            FROM leaderboards l
            JOIN quiz_sessions qs ON l.session_id = qs.id
            JOIN topics t ON qs.topic_id = t.id
            WHERE l.user_id = $1
            GROUP BY t.id, t.name
            ORDER BY total_points DESC
        `, [userId]);
        
        res.json({
            success: true,
            stats: {
                overall: stats.rows[0],
                by_topic: topicStats.rows
            }
        });
    } catch (error) {
        logger.error('Get user stats error:', error);
        next(error);
    }
};

module.exports = {
    getLeaderboardBySession,
    getLeaderboardByTopic,
    getGlobalLeaderboard,
    getUserStats
};

