const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quizController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Routes chỉ dành cho admin
router.post('/create', authMiddleware, roleMiddleware(['admin']), quizController.createQuizSession);
router.post('/:sessionId/start', authMiddleware, roleMiddleware(['admin']), quizController.startQuizSession);
router.post('/:sessionId/end', authMiddleware, roleMiddleware(['admin']), quizController.endQuizSession);

// Routes cho user
router.post('/join', authMiddleware, quizController.joinQuizSession);
router.post('/:sessionId/answer', authMiddleware, quizController.submitAnswer);

// Routes công khai (cần đăng nhập)
router.get('/:sessionId', authMiddleware, quizController.getQuizSession);

module.exports = router;

