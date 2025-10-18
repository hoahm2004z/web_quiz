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

    // DOM Elements
    const topicFilter = document.getElementById('topicFilter');
    const questionsListContainer = document.getElementById('questionsList');
    
    // Details Modal
    const detailsModal = document.getElementById('detailsModal');
    const closeDetailsModalBtn = document.getElementById('closeModal');
    
    // Import Modal
    const importModal = document.getElementById('importModal');
    const bulkImportBtn = document.getElementById('bulkImportBtn');
    const closeImportModalBtn = document.getElementById('closeImportModal');
    const cancelImportBtn = document.getElementById('cancelImportBtn');
    const confirmImportBtn = document.getElementById('confirmImportBtn');
    const importTopicFilter = document.getElementById('importTopicFilter');

    let allQuestions = []; // Cache to store all questions with answers

    // --- Modal Event Listeners ---
    // Details Modal
    closeDetailsModalBtn.addEventListener('click', () => detailsModal.style.display = 'none');
    window.addEventListener('click', (e) => {
        if (e.target === detailsModal) detailsModal.style.display = 'none';
        if (e.target === importModal) importModal.style.display = 'none';
    });

    // Import Modal
    bulkImportBtn.addEventListener('click', () => importModal.style.display = 'flex');
    closeImportModalBtn.addEventListener('click', () => importModal.style.display = 'none');
    cancelImportBtn.addEventListener('click', () => importModal.style.display = 'none');
    confirmImportBtn.addEventListener('click', handleBulkImport);


    /**
     * Load all topics into the filter dropdown
     */
    async function loadTopics() {
        try {
            const result = await api.getTopics();
            if (result.success) {
                // Clear existing options
                topicFilter.innerHTML = '<option value="all">Tất cả chủ đề</option>';
                importTopicFilter.innerHTML = '<option value="">-- Chọn chủ đề --</option>';

                result.topics.forEach(topic => {
                    const option = document.createElement('option');
                    option.value = topic.id;
                    option.textContent = topic.name;
                    // Clone node to add to both selects
                    topicFilter.appendChild(option.cloneNode(true));
                    importTopicFilter.appendChild(option);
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
            const result = await api.getAllQuestions();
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
                    <h3>Chưa có câu hỏi nào thuộc chủ đề này</h3>
                    <p>Hãy <a href="/frontend/pages/admin/create-question.html">tạo câu hỏi mới</a>!</p>
                </div>
            `;
            return;
        }

        questionsListContainer.innerHTML = questions.map(q => {
            const answersHtml = (q.answers || []).map(answer => `
                <li class=${answer.is_correct ? "correct-answer" : ""}>
                    ${Helpers.escapeHtml(answer.answer_text)}
                    ${answer.is_correct ? " (Đáp án đúng)" : ""}
                </li>
            `).join('');

            return `
            <div class="question-card-manage">
                <div class="question-content">
                    <p class="topic-badge">${Helpers.escapeHtml(q.topic_name)}</p>
                    <h4 class="question-text">${Helpers.escapeHtml(q.question_text)}</h4>
                    <ul class="answers-preview">
                        ${answersHtml}
                    </ul>
                </div>
                <div class="question-actions">
                    <button class="btn btn-sm btn-info" onclick="viewDetails(${q.id})">📄 Chi tiết</button>
                    <button class="btn btn-sm btn-secondary" onclick="editQuestion(${q.id})">✏️ Sửa</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteQuestion(${q.id}, '${Helpers.escapeJsString(q.question_text)}')">🗑️ Xóa</button>
                </div>
            </div>
        `}).join('');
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
     * Handle the bulk import process
     */
    async function handleBulkImport() {
        const topic_id = importTopicFilter.value;
        const jsonInput = document.getElementById('jsonInput').value;

        Helpers.hideError('importError');
        Helpers.hideSuccess('importSuccess');

        // Validation
        if (!topic_id) {
            Helpers.showError('importError', 'Vui lòng chọn một chủ đề.');
            return;
        }
        let parsedJson;
        try {
            parsedJson = JSON.parse(jsonInput);
        } catch (error) {
            Helpers.showError('importError', 'Lỗi cú pháp JSON. Vui lòng kiểm tra lại dữ liệu.');
            return;
        }
        if (!parsedJson.questions || !Array.isArray(parsedJson.questions)) {
             Helpers.showError('importError', 'JSON phải có một key là "questions" chứa một mảng các câu hỏi.');
            return;
        }

        Helpers.disableButton('confirmImportBtn', 'Đang import & tạo audio...');

        try {
            const result = await api.createBulkQuestions(topic_id, parsedJson.questions, true); // true = generate_audio
            if (result.success) {
                Helpers.showSuccess('importSuccess', result.message);
                // Reset form and reload questions
                document.getElementById('jsonInput').value = '';
                await loadAllQuestions(); // Reload all questions
                setTimeout(() => {
                    importModal.style.display = 'none';
                    Helpers.hideSuccess('importSuccess');
                }, 2000);
            }
        } catch (error) {
            Helpers.showError('importError', error.message);
        } finally {
            Helpers.enableButton('confirmImportBtn');
        }
    }


    /**
     * Show question details in modal
     * @param {number} id - The ID of the question to view
     */
    window.viewDetails = (id) => {
        const question = allQuestions.find(q => q.id === id);
        if (!question) {
            alert('Không tìm thấy câu hỏi!');
            return;
        }
        
        const modalBody = document.getElementById('modalBody');
        const answersHtml = (question.answers || []).map(answer => `
            <li class=${answer.is_correct ? "correct-answer" : ""}>
                <p>${Helpers.escapeHtml(answer.answer_text)}</p>
            </li>
        `).join('');

        modalBody.innerHTML = `
            <div class="question-detail-view">
                <p><strong>Chủ đề:</strong> ${Helpers.escapeHtml(question.topic_name)}</p>
                <hr>
                <h4>Nội dung câu hỏi:</h4>
                <p>${Helpers.escapeHtml(question.question_text)}</p>
                <br>
                <h4>Các câu trả lời:</h4>
                <ul class="answers-list-modal">${answersHtml}</ul>
                <br>
                <h4>Giải thích đáp án:</h4>
                <p class="explanation-text">${question.explanation ? Helpers.escapeHtml(question.explanation) : '<em>Chưa có giải thích cho câu hỏi này.</em>'}</p>
                <hr>
                <div class="details-grid">
                    <span><strong>Độ khó:</strong> ${question.difficulty}</span>
                    <span><strong>Điểm:</strong> ${question.points}</span>
                    <span><strong>Thời gian:</strong> ${question.time_limit}s</span>
                </div>
            </div>
        `;
        detailsModal.style.display = 'flex';
    };

    /**
     * Delete a question
     */
    window.deleteQuestion = async (id, text) => {
        if (!confirm(`Bạn có chắc chắn muốn xóa câu hỏi:\n"${text}"?`)) {
            return;
        }
        try {
            const result = await api.deleteQuestion(id);
            if (result.success) {
                // Reload questions after deleting by refiltering from cache
                allQuestions = allQuestions.filter(q => q.id !== id);
                topicFilter.dispatchEvent(new Event('change')); // Trigger filter change to re-render
            } else {
                alert(`Lỗi: ${result.message}`);
            }
        } catch (error) {
            console.error('Error deleting question:', error);
            alert(`Lỗi: ${error.message}`);
        }
    };
    
    /**
     * Edit a question
     */
    window.editQuestion = (id) => {
        window.location.href = `/frontend/pages/admin/create-question.html?edit=true&questionId=${id}`;
    };

    // Initial load
    loadTopics();
    loadAllQuestions();
});
