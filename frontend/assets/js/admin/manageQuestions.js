/**
 * Manage Questions Page
 */
document.addEventListener('DOMContentLoaded', () => {
    // Check authentication
    if (!Storage.isLoggedIn() || !Storage.isAdmin()) {
        window.location.href = '/frontend/pages/login.html';
        return;
    }

    // Set user info
    const user = Storage.getUser();
    if (user) {
        document.getElementById('userInfo').textContent = user.username;
    }

    // Logout handler
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            Storage.clear();
            api.setToken(null);
            window.location.href = '/frontend/pages/login.html';
        });
    }

    const topicFilter = document.getElementById('topicFilter');
    const questionsListContainer = document.getElementById('questionsList');
    let allQuestions = []; // Cache to store all questions

    /**
     * Load all topics into the filter dropdown
     */
    async function loadTopics() {
        try {
            const result = await api.getTopics();
            if (result.success) {
                result.topics.forEach(topic => {
                    const option = document.createElement('option');
                    option.value = topic.id;
                    option.textContent = topic.name;
                    topicFilter.appendChild(option);
                });
            }
        } catch (error) {
            console.error('Error loading topics:', error);
        }
    }

    /**
     * Load all questions from all topics
     */
    async function loadAllQuestions() {
        try {
            questionsListContainer.innerHTML = '<p class="loading">Đang tải câu hỏi...</p>';
            const result = await api.getAllQuestions(); // Assuming an API endpoint to get all questions
            if (result.success) {
                allQuestions = result.questions;
                displayQuestions(allQuestions);
            } else {
                questionsListContainer.innerHTML = `<p class="error-message">${result.message || 'Không thể tải câu hỏi.'}</p>`;
            }
        } catch (error) {
            console.error('Error loading questions:', error);
            questionsListContainer.innerHTML = `<p class="error-message">Lỗi: ${error.message}</p>`;
        }
    }

    /**
     * Display questions in the list
     * @param {Array} questions - The array of questions to display
     */
    function displayQuestions(questions) {
        if (questions.length === 0) {
            questionsListContainer.innerHTML = `
                <div class="empty-state">
                    <h3>Chưa có câu hỏi nào</h3>
                    <p>Hãy tạo câu hỏi đầu tiên!</p>
                </div>
            `;
            return;
        }

        questionsListContainer.innerHTML = questions.map(q => `
            <div class="question-card">
                <div class="question-card-content">
                    <p class="question-topic">${Helpers.escapeHtml(q.topic_name || 'Không rõ chủ đề')}</p>
                    <h4 class="question-text">${Helpers.escapeHtml(q.question_text)}</h4>
                    <div class="question-details">
                        <span><strong>Độ khó:</strong> ${q.difficulty}</span>
                        <span><strong>Điểm:</strong> ${q.points}</span>
                        <span><strong>Thời gian:</strong> ${q.time_limit}s</span>
                    </div>
                </div>
                <div class="question-card-actions">
                    <button class="btn btn-sm btn-secondary" onclick="editQuestion(${q.id})">✏️ Sửa</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteQuestion(${q.id}, '${Helpers.escapeJsString(q.question_text)}')">🗑️ Xóa</button>
                </div>
            </div>
        `).join('');
    }

    /**
     * Filter questions based on selected topic
     */
    topicFilter.addEventListener('change', () => {
        const selectedTopicId = topicFilter.value;
        if (selectedTopicId === 'all') {
            displayQuestions(allQuestions);
        } else {
            const filteredQuestions = allQuestions.filter(q => q.topic_id == selectedTopicId);
            displayQuestions(filteredQuestions);
        }
    });

    /**
     * Delete a question
     * @param {number} id - The ID of the question to delete
     * @param {string} text - The text of the question for confirmation
     */
    window.deleteQuestion = async (id, text) => {
        if (!confirm(`Bạn có chắc chắn muốn xóa câu hỏi:\n"${text}"?`)) {
            return;
        }
        try {
            const result = await api.deleteQuestion(id);
            if (result.success) {
                // Reload questions after deleting
                loadAllQuestions();
            } else {
                alert(`Lỗi: ${result.message}`);
            }
        } catch (error) {
            console.error('Error deleting question:', error);
            alert(`Lỗi: ${error.message}`);
        }
    };
    
    /**
     * Edit a question (redirects to create page with params)
     * @param {number} id - The ID of the question to edit
     */
    window.editQuestion = (id) => {
        window.location.href = `/frontend/pages/admin/create-question.html?edit=true&questionId=${id}`;
    };


    // Initial load
    loadTopics();
    loadAllQuestions();
});
