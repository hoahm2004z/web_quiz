const express = require('express');
const router = express.Router();
const topicController = require('../controllers/topicController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Routes công khai (cần đăng nhập)
router.get('/', authMiddleware, topicController.getAllTopics);
router.get('/:id', authMiddleware, topicController.getTopicById);

// Routes chỉ dành cho admin
router.post('/', authMiddleware, roleMiddleware(['admin']), topicController.createTopic);
router.put('/:id', authMiddleware, roleMiddleware(['admin']), topicController.updateTopic);
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), topicController.deleteTopic);

module.exports = router;

