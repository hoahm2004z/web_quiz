const express = require('express');
const router = express.Router();
const leaderboardController = require('../controllers/leaderboardController');
const authMiddleware = require('../middleware/authMiddleware');

// Lấy bảng xếp hạng theo phiên
router.get('/session/:sessionId', authMiddleware, leaderboardController.getLeaderboardBySession);

// Lấy bảng xếp hạng theo chủ đề
router.get('/topic/:topicId', authMiddleware, leaderboardController.getLeaderboardByTopic);

// Lấy bảng xếp hạng toàn hệ thống
router.get('/global', authMiddleware, leaderboardController.getGlobalLeaderboard);

// Lấy thống kê cá nhân
router.get('/stats/me', authMiddleware, leaderboardController.getUserStats);

module.exports = router;

