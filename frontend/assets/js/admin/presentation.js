/**
 * Presentation Setup Page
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
    const topicSelect = document.getElementById('topicSelect');
    const startSessionBtn = document.getElementById('startSessionBtn');
    const sessionInfo = document.getElementById('sessionInfo');
    const sessionCodeEl = document.getElementById('sessionCode');
    const presenterLink = document.getElementById('presenterLink');

    /**
     * Load topics into the select dropdown
     */
    async function loadTopics() {
        try {
            const result = await api.getTopics();
            if (result.success && result.topics.length > 0) {
                topicSelect.innerHTML = '<option value="">-- Chọn một chủ đề --</option>';
                result.topics.forEach(topic => {
                    const option = document.createElement('option');
                    option.value = topic.id;
                    option.textContent = topic.name;
                    topicSelect.appendChild(option);
                });
            } else {
                 topicSelect.innerHTML = '<option value="">-- Không có chủ đề nào --</option>';
                 startSessionBtn.disabled = true;
            }
        } catch (error) {
            console.error('Error loading topics:', error);
            Helpers.showError('errorMessage', 'Không thể tải danh sách chủ đề.');
        }
    }

    /**
     * Handle starting a new quiz session
     */
    async function startSession() {
        const topicId = topicSelect.value;
        if (!topicId) {
            Helpers.showError('errorMessage', 'Vui lòng chọn một chủ đề.');
            return;
        }

        Helpers.hideError('errorMessage');
        Helpers.disableButton('startSessionBtn', 'Đang tạo phiên...');

        try {
            const result = await api.createQuizSession(topicId);
            if (result.success) {
                const session = result.session;
                sessionCodeEl.textContent = session.session_code;
                sessionInfo.style.display = 'block';

                // Update presenter link and show it
                presenterLink.href = `/frontend/pages/admin/quiz-presenter.html?sessionId=${session.id}`;
                presenterLink.style.display = 'block';
                
                startSessionBtn.style.display = 'none'; // Hide the start button
            }
        } catch (error) {
            Helpers.showError('errorMessage', error.message);
            Helpers.enableButton('startSessionBtn');
        }
    }

    startSessionBtn.addEventListener('click', startSession);

    // Initial load
    loadTopics();
});
