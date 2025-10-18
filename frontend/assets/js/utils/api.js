/**
 * API Client for Quiz App
 */

class API {
    constructor() {
        // Determine backend base URL dynamically for deployment
        let backendBase = 'http://localhost:3000';
        try {
            // Allow override via global variable when hosting frontend on a different domain
            // Example: set window.__BACKEND_BASE_URL__ = 'https://quiz.yourdomain.com' in a config script
            if (typeof window !== 'undefined') {
                backendBase = (window.__BACKEND_BASE_URL__ || window.location.origin || backendBase);
            }
        } catch (e) {}
        this.baseURL = `${backendBase}/api`;
        this.token = localStorage.getItem('token');
    }
    
    /**
     * Set authentication token
     */
    setToken(token) {
        this.token = token;
        if (token) {
            localStorage.setItem('token', token);
        } else {
            localStorage.removeItem('token');
        }
    }
    
    /**
     * Get authentication token
     */
    getToken() {
        return this.token || localStorage.getItem('token');
    }
    
    /**
     * Get request headers
     */
    getHeaders() {
        const headers = {
            'Content-Type': 'application/json'
        };
        
        const token = this.getToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        return headers;
    }
    
    /**
     * Make API request
     */
    async request(endpoint, method = 'GET', data = null) {
        const options = {
            method: method,
            headers: this.getHeaders()
        };
        
        if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
            options.body = JSON.stringify(data);
        }
        
        try {
            const response = await fetch(`${this.baseURL}${endpoint}`, options);
            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.message || 'Đã xảy ra lỗi');
            }
            
            return result;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }
    
    // ============================================
    // AUTH ENDPOINTS
    // ============================================
    
    async login(username, password) {
        return await this.request('/auth/login', 'POST', { username, password });
    }
    
    async register(username, email, password, role = 'user') {
        return await this.request('/auth/register', 'POST', { username, email, password, role });
    }
    
    async verify() {
        return await this.request('/auth/verify');
    }
    
    async getProfile() {
        return await this.request('/auth/profile');
    }
    
    // ============================================
    // PASSWORD ENDPOINTS
    // ============================================
    
    async forgotPassword(email) {
        return await this.request('/password/forgot-password', 'POST', { email });
    }
    
    async verifyResetToken(token) {
        return await this.request(`/password/verify-token/${token}`);
    }
    
    async resetPassword(token, newPassword) {
        return await this.request('/password/reset-password', 'POST', { token, newPassword });
    }
    
    async changePassword(currentPassword, newPassword) {
        return await this.request('/password/change-password', 'POST', { currentPassword, newPassword });
    }
    
    // ============================================
    // TOPICS ENDPOINTS
    // ============================================
    
    async getTopics() {
        return await this.request('/topics');
    }
    
    async getTopicById(id) {
        return await this.request(`/topics/${id}`);
    }
    
    async createTopic(name, description) {
        return await this.request('/topics', 'POST', { name, description });
    }
    
    async updateTopic(id, name, description) {
        return await this.request(`/topics/${id}`, 'PUT', { name, description });
    }
    
    async deleteTopic(id) {
        return await this.request(`/topics/${id}`, 'DELETE');
    }
    
    // ============================================
    // QUESTIONS ENDPOINTS
    // ============================================
    
    async getAllQuestions() {
        return await this.request('/questions');
    }
    
    async getQuestionsByTopic(topicId) {
        return await this.request(`/questions/topic/${topicId}`);
    }
    
    async getQuestionById(id) {
        return await this.request(`/questions/${id}`);
    }
    
    async createQuestion(questionData) {
        return await this.request('/questions', 'POST', questionData);
    }
    
    async updateQuestion(id, questionData) {
        return await this.request(`/questions/${id}`, 'PUT', questionData);
    }
    
    async deleteQuestion(id) {
        return await this.request(`/questions/${id}`, 'DELETE');
    }

    async createBulkQuestions(topic_id, questions, generate_audio = true) {
        return await this.request('/questions/bulk', 'POST', { topic_id, questions, generate_audio });
    }
    
    // ============================================
    // QUIZ ENDPOINTS
    // ============================================
    
    async createQuizSession(topicId) {
        return await this.request('/quiz/create', 'POST', { topic_id: topicId });
    }
    
    async startQuizSession(sessionId) {
        return await this.request(`/quiz/${sessionId}/start`, 'POST');
    }
    
    async endQuizSession(sessionId) {
        return await this.request(`/quiz/${sessionId}/end`, 'POST');
    }
    
    async joinQuiz(sessionCode) {
        return await this.request('/quiz/join', 'POST', { session_code: sessionCode });
    }
    
    async submitAnswer(sessionId, questionId, answerId, timeTaken) {
        return await this.request(`/quiz/${sessionId}/answer`, 'POST', {
            question_id: questionId,
            answer_id: answerId,
            time_taken: timeTaken
        });
    }
    
    async getQuizSession(sessionId) {
        return await this.request(`/quiz/${sessionId}`);
    }
    
    // ============================================
    // LEADERBOARD ENDPOINTS
    // ============================================
    
    async getLeaderboardBySession(sessionId) {
        return await this.request(`/leaderboard/session/${sessionId}`);
    }
    
    async getLeaderboardByTopic(topicId) {
        return await this.request(`/leaderboard/topic/${topicId}`);
    }
    
    async getGlobalLeaderboard(limit = 50) {
        return await this.request(`/leaderboard/global?limit=${limit}`);
    }
    
    async getUserStats() {
        return await this.request('/leaderboard/stats/me');
    }
}

// Create global API instance
const api = new API();

