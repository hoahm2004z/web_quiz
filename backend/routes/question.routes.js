const express = require('express');
const router = express.Router();
const questionController = require('../controllers/questionController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const { validateQuestion } = require('../middleware/validation');

// Route để lấy tất cả câu hỏi (cho admin)
router.get('/', authMiddleware, roleMiddleware(['admin']), questionController.getAllQuestions);

// Routes công khai (cần đăng nhập)
router.get('/topic/:topicId', authMiddleware, questionController.getQuestionsByTopic);
router.get('/:id', authMiddleware, questionController.getQuestionById);

// Routes chỉ dành cho admin
router.post('/', authMiddleware, roleMiddleware(['admin']), validateQuestion, questionController.createQuestion);
router.put('/:id', authMiddleware, roleMiddleware(['admin']), questionController.updateQuestion);
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), questionController.deleteQuestion);

// Route để tạo hàng loạt câu hỏi
router.post('/bulk', authMiddleware, roleMiddleware(['admin']), questionController.createBulkQuestions);

module.exports = router;

