/**
 * Create/Edit Question Page
 */
document.addEventListener('DOMContentLoaded', async () => {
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

    // Check for edit mode
    const isEditMode = Helpers.getQueryParam('edit') === 'true';
    const questionId = isEditMode ? Helpers.getQueryParam('questionId') : null;

    // DOM Elements
    const questionForm = document.getElementById('questionForm');
    const pageTitle = document.querySelector('.content-header h1');
    const submitBtn = document.getElementById('submitBtn');
    const answersContainer = document.getElementById('answersContainer');
    let answerCount = 0;

    await loadTopics();

    if (isEditMode && questionId) {
        pageTitle.textContent = 'Chỉnh sửa câu hỏi';
        submitBtn.textContent = 'Cập nhật câu hỏi';
        await loadQuestionForEdit(questionId);
    } else {
        // Add initial answers for create mode
        addAnswer();
        addAnswer();
        addAnswer();
        addAnswer();
    }

    /**
     * Load topics into select dropdown
     */
    async function loadTopics() {
        try {
            const result = await api.getTopics();
            if (result.success) {
                const select = document.getElementById('topic');
                result.topics.forEach(topic => {
                    const option = document.createElement('option');
                    option.value = topic.id;
                    option.textContent = topic.name;
                    select.appendChild(option);
                });
            }
        } catch (error) {
            console.error('Error loading topics:', error);
        }
    }

    /**
     * Load existing question data into the form for editing
     * @param {number} id
     */
    async function loadQuestionForEdit(id) {
        try {
            const result = await api.getQuestionById(id);
            if (result.success) {
                const q = result.question;
                document.getElementById('topic').value = q.topic_id;
                document.getElementById('questionText').value = q.question_text;
                document.getElementById('explanation').value = q.explanation || '';
                document.getElementById('difficulty').value = q.difficulty;
                document.getElementById('points').value = q.points;
                document.getElementById('timeLimit').value = q.time_limit;
                
                // Populate answers
                answersContainer.innerHTML = '';
                answerCount = 0;
                if (q.answers && q.answers.length > 0) {
                    q.answers.forEach(answer => {
                        addAnswer(answer.answer_text, answer.is_correct);
                    });
                }
            } else {
                alert('Không thể tải câu hỏi để chỉnh sửa.');
            }
        } catch (error) {
            console.error('Error loading question for edit:', error);
        }
    }

    // Answer management
    function addAnswer(text = '', isCorrect = false) {
        answerCount++;
        const answerItem = document.createElement('div');
        answerItem.className = 'answer-item';
        answerItem.id = `answer-${answerCount}`;
        answerItem.innerHTML = `
            <div style="flex: 1;">
                <input type="text" 
                       placeholder="Nhập câu trả lời ${answerCount}" 
                       class="answer-text" 
                       value="${Helpers.escapeHtml(text)}"
                       required>
                <div class="checkbox-group">
                    <input type="checkbox" 
                           class="answer-correct" 
                           id="correct-${answerCount}"
                           ${isCorrect ? 'checked' : ''}>
                    <label for="correct-${answerCount}">Câu trả lời đúng</label>
                </div>
            </div>
            <button type="button" class="btn btn-danger" onclick="removeAnswer(${answerCount})">
                Xóa
            </button>
        `;
        answersContainer.appendChild(answerItem);
    }

    window.removeAnswer = (id) => {
        const element = document.getElementById(`answer-${id}`);
        if (element) {
            element.remove();
        }
    };

    document.getElementById('addAnswerBtn').addEventListener('click', () => addAnswer());

    // Form submission
    questionForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        Helpers.hideError('errorMessage');
        Helpers.hideSuccess('successMessage');
        
        // Get form data
        const formData = {
            topic_id: parseInt(document.getElementById('topic').value),
            question_text: document.getElementById('questionText').value.trim(),
            explanation: document.getElementById('explanation').value.trim(),
            difficulty: document.getElementById('difficulty').value,
            points: parseInt(document.getElementById('points').value),
            time_limit: parseInt(document.getElementById('timeLimit').value),
            generate_audio: document.getElementById('generateAudio').checked,
            answers: []
        };
        
        // Get answers
        const answerItems = document.querySelectorAll('.answer-item');
        answerItems.forEach(item => {
            const text = item.querySelector('.answer-text').value.trim();
            const isCorrect = item.querySelector('.answer-correct').checked;
            if (text) {
                formData.answers.push({ answer_text: text, is_correct: isCorrect });
            }
        });
        
        // Validation
        if (formData.answers.length < 2) {
            Helpers.showError('errorMessage', 'Phải có ít nhất 2 câu trả lời');
            return;
        }
        if (formData.answers.filter(a => a.is_correct).length === 0) {
            Helpers.showError('errorMessage', 'Phải có ít nhất 1 câu trả lời đúng');
            return;
        }
        
        Helpers.disableButton('submitBtn', isEditMode ? 'Đang cập nhật...' : 'Đang tạo...');
        
        try {
            let result;
            if (isEditMode) {
                result = await api.updateQuestion(questionId, formData);
            } else {
                result = await api.createQuestion(formData);
            }
            
            if (result.success) {
                Helpers.showSuccess('successMessage', result.message);
                if (isEditMode) {
                    setTimeout(() => {
                        window.location.href = '/frontend/pages/admin/manage-questions.html';
                    }, 1500);
                } else {
                    questionForm.reset();
                    answersContainer.innerHTML = '';
                    answerCount = 0;
                    addAnswer();
                    addAnswer();
                    addAnswer();
                    addAnswer();
                    window.scrollTo(0, 0);
                }
            }
        } catch (error) {
            Helpers.showError('errorMessage', error.message);
        } finally {
            Helpers.enableButton('submitBtn');
        }
    });
});

