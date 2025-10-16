/**
 * Admin Dashboard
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

// Load dashboard data
async function loadDashboard() {
    try {
        // Load topics
        const topicsResult = await api.getTopics();
        if (topicsResult.success) {
            const totalTopics = topicsResult.topics.length;
            document.getElementById('totalTopics').textContent = totalTopics;
            
            // Display recent topics
            displayRecentTopics(topicsResult.topics.slice(0, 5));
            
            // Count total questions
            let totalQuestions = 0;
            for (const topic of topicsResult.topics) {
                const questionsResult = await api.getQuestionsByTopic(topic.id);
                if (questionsResult.success) {
                    totalQuestions += questionsResult.questions.length;
                }
            }
            document.getElementById('totalQuestions').textContent = totalQuestions;
        }
        
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

function displayRecentTopics(topics) {
    const container = document.getElementById('recentTopics');
    
    if (topics.length === 0) {
        container.innerHTML = '<p class="text-muted">Chưa có chủ đề nào</p>';
        return;
    }
    
    container.innerHTML = topics.map(topic => `
        <div class="topic-item">
            <div>
                <h4>${Helpers.escapeHtml(topic.name)}</h4>
                <p>${Helpers.escapeHtml(topic.description || 'Không có mô tả')}</p>
            </div>
            <div class="topic-actions">
                <a href="/frontend/pages/admin/manage-questions.html?topic=${topic.id}" class="btn btn-primary">
                    Xem câu hỏi
                </a>
            </div>
        </div>
    `).join('');
}

// Load dashboard on page load
loadDashboard();

