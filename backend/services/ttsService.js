const axios = require('axios');
const logger = require('../utils/logger');

const TTS_SERVICE_URL = process.env.TTS_SERVICE_URL || 'http://localhost:5000';

class TTSService {
    /**
     * Tạo âm thanh từ văn bản
     */
    async generateAudio(text, type = 'question') {
        try {
            logger.debug(`Generating ${type} audio for text: ${text.substring(0, 50)}...`);
            
            const response = await axios.post(`${TTS_SERVICE_URL}/generate`, {
                text: text,
                type: type
            }, {
                timeout: 30000 // 30 seconds timeout
            });
            
            if (response.data && response.data.success) {
                logger.success(`Audio generated successfully: ${response.data.audio_url}`);
                return response.data;
            } else {
                throw new Error('TTS service returned unsuccessful response');
            }
        } catch (error) {
            logger.error('TTS service error:', error.message);
            
            if (error.code === 'ECONNREFUSED') {
                throw new Error('Không thể kết nối tới TTS service. Vui lòng kiểm tra service đang chạy.');
            } else if (error.code === 'ETIMEDOUT') {
                throw new Error('TTS service timeout');
            } else {
                throw new Error(`Lỗi khi tạo âm thanh: ${error.message}`);
            }
        }
    }
    
    /**
     * Tạo âm thanh cho câu hỏi
     */
    async generateQuestionAudio(questionText) {
        return await this.generateAudio(questionText, 'question');
    }
    
    /**
     * Tạo âm thanh cho câu trả lời
     */
    async generateAnswerAudio(answerText) {
        return await this.generateAudio(answerText, 'answer');
    }
    
    /**
     * Kiểm tra TTS service có hoạt động không
     */
    async checkHealth() {
        try {
            const response = await axios.get(`${TTS_SERVICE_URL}/health`, {
                timeout: 5000
            });
            return response.status === 200;
        } catch (error) {
            logger.warning('TTS service health check failed:', error.message);
            return false;
        }
    }
}

module.exports = new TTSService();

