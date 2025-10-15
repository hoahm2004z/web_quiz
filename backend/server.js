const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

// Import database
const { pool } = require('./config/database');

// Import routes
const authRoutes = require('./routes/auth.routes');
const passwordRoutes = require('./routes/password.routes');
const topicRoutes = require('./routes/topic.routes');
const questionRoutes = require('./routes/question.routes');
const quizRoutes = require('./routes/quiz.routes');
const leaderboardRoutes = require('./routes/leaderboard.routes');

// Import middleware
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const logger = require('./utils/logger');

// Create Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
app.use((req, res, next) => {
    logger.info(`${req.method} ${req.path}`, {
        ip: req.ip,
        user: req.user?.username || 'anonymous'
    });
    next();
});

// Serve static files (uploaded audio files)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'Server is running',
        timestamp: new Date().toISOString()
    });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/password', passwordRoutes);
app.use('/api/topics', topicRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/leaderboard', leaderboardRoutes);

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Quiz App API',
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            topics: '/api/topics',
            questions: '/api/questions',
            quiz: '/api/quiz',
            leaderboard: '/api/leaderboard'
        }
    });
});

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// Graceful shutdown
process.on('SIGTERM', () => {
    logger.info('SIGTERM signal received: closing HTTP server');
    server.close(() => {
        logger.info('HTTP server closed');
        pool.end(() => {
            logger.info('Database pool has ended');
            process.exit(0);
        });
    });
});

// Start server
const server = app.listen(PORT, () => {
    logger.success(`
    ╔═══════════════════════════════════════╗
    ║   🚀 Quiz App Server Started          ║
    ║                                       ║
    ║   Port: ${PORT}                       ║
    ║   Environment: ${process.env.NODE_ENV || 'development'}            ║
    ║   URL: http://localhost:${PORT}        ║
    ║                                       ║
    ║   API Docs: http://localhost:${PORT}/  ║
    ╚═══════════════════════════════════════╝
    `);
});

module.exports = app;

