/**
 * Create Question Page
 */

// Check authentication
if (!Storage.isLoggedIn() || !Storage.isAdmin()) {
    window.location.href = '/frontend/pages/login.html';
}

// Set user info
const user = Storage.getUser();
if (user) {
    const userInfoElements = document.querySelectorAll('#userInfo');
    userInfoElements.forEach(el => {
        el.textContent = user.username;
    });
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

// Load topics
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

// Answer management
let answerCount = 0;

function addAnswer() {
    answerCount++;
    const container = document.getElementById('answersContainer');
    
    const answerItem = document.createElement('div');
    answerItem.className = 'answer-item';
    answerItem.id = `answer-${answerCount}`;
    answerItem.innerHTML = `
        <div style="flex: 1;">
            <input type="text" 
                   placeholder="Nhập câu trả lời ${answerCount}" 
                   class="answer-text" 
                   required>
            <div class="checkbox-group">
                <input type="checkbox" 
                       class="answer-correct" 
                       id="correct-${answerCount}">
                <label for="correct-${answerCount}">Câu trả lời đúng</label>
            </div>
        </div>
        <button type="button" class="btn btn-danger" onclick="removeAnswer(${answerCount})">
            Xóa
        </button>
    `;
    
    container.appendChild(answerItem);
}

function removeAnswer(id) {
    const element = document.getElementById(`answer-${id}`);
    if (element) {
        element.remove();
    }
}

// Add initial answers
addAnswer();
addAnswer();
addAnswer();
addAnswer();

// Add answer button
document.getElementById('addAnswerBtn').addEventListener('click', addAnswer);

// Form submission
const questionForm = document.getElementById('questionForm');
questionForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    Helpers.hideError('errorMessage');
    Helpers.hideSuccess('successMessage');
    
    // Get form data
    const formData = {
        topic_id: parseInt(document.getElementById('topic').value),
        question_text: document.getElementById('questionText').value.trim(),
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
            formData.answers.push({
                answer_text: text,
                is_correct: isCorrect
            });
        }
    });
    
    // Validation
    if (formData.answers.length < 2) {
        Helpers.showError('errorMessage', 'Phải có ít nhất 2 câu trả lời');
        return;
    }
    
    const correctAnswers = formData.answers.filter(a => a.is_correct);
    if (correctAnswers.length === 0) {
        Helpers.showError('errorMessage', 'Phải có ít nhất 1 câu trả lời đúng');
        return;
    }
    
    Helpers.disableButton('submitBtn', 'Đang tạo câu hỏi...');
    
    try {
        const result = await api.createQuestion(formData);
        
        if (result.success) {
            Helpers.showSuccess('successMessage', 'Tạo câu hỏi thành công!');
            questionForm.reset();
            
            // Reset answers
            document.getElementById('answersContainer').innerHTML = '';
            answerCount = 0;
            addAnswer();
            addAnswer();
            addAnswer();
            addAnswer();
            
            // Scroll to top
            window.scrollTo(0, 0);
        }
    } catch (error) {
        Helpers.showError('errorMessage', error.message);
    } finally {
        Helpers.enableButton('submitBtn');
    }
});

// Load topics on page load
loadTopics();

