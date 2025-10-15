/**
 * Leaderboard Page
 */

// Check authentication
if (!Storage.isLoggedIn()) {
    window.location.href = '/frontend/pages/login.html';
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

// Tab switching
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        
        // Update active tab
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Show content
        tabContents.forEach(content => {
            if (content.id === `${tab}Tab`) {
                content.classList.add('active');
            } else {
                content.classList.remove('active');
            }
        });
        
        // Load data
        if (tab === 'global') {
            loadGlobalLeaderboard();
        }
    });
});

// Load global leaderboard
async function loadGlobalLeaderboard() {
    const container = document.getElementById('globalLeaderboard');
    Helpers.showLoading('globalLeaderboard');
    
    try {
        const result = await api.getGlobalLeaderboard(50);
        
        if (result.success && result.leaderboard.length > 0) {
            displayLeaderboard(result.leaderboard, container);
        } else {
            container.innerHTML = '<p class="text-muted">Chưa có dữ liệu</p>';
        }
    } catch (error) {
        console.error('Error loading global leaderboard:', error);
        container.innerHTML = '<p class="error-message">Không thể tải bảng xếp hạng</p>';
    }
}

// Load topics for topic leaderboard
async function loadTopics() {
    try {
        const result = await api.getTopics();
        
        if (result.success) {
            const select = document.getElementById('topicSelect');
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

// Topic select change
const topicSelect = document.getElementById('topicSelect');
if (topicSelect) {
    topicSelect.addEventListener('change', async () => {
        const topicId = topicSelect.value;
        
        if (!topicId) {
            document.getElementById('topicLeaderboard').innerHTML = '<p class="text-muted">Vui lòng chọn chủ đề</p>';
            return;
        }
        
        const container = document.getElementById('topicLeaderboard');
        Helpers.showLoading('topicLeaderboard');
        
        try {
            const result = await api.getLeaderboardByTopic(topicId);
            
            if (result.success && result.leaderboard.length > 0) {
                displayLeaderboard(result.leaderboard, container);
            } else {
                container.innerHTML = '<p class="text-muted">Chưa có dữ liệu cho chủ đề này</p>';
            }
        } catch (error) {
            console.error('Error loading topic leaderboard:', error);
            container.innerHTML = '<p class="error-message">Không thể tải bảng xếp hạng</p>';
        }
    });
}

// Display leaderboard
function displayLeaderboard(data, container) {
    const html = data.map(item => {
        let rankClass = '';
        if (item.rank === 1) rankClass = 'gold';
        else if (item.rank === 2) rankClass = 'silver';
        else if (item.rank === 3) rankClass = 'bronze';
        
        return `
            <div class="leaderboard-item">
                <div class="rank ${rankClass}">${item.rank}</div>
                <div class="username">${Helpers.escapeHtml(item.username)}</div>
                <div class="points">
                    <strong>${item.total_points || 0}</strong>
                    <small>điểm</small>
                </div>
                <div class="correct">
                    <strong>${item.total_correct || item.correct_answers || 0}</strong>
                    <small>câu đúng</small>
                </div>
                <div class="accuracy">
                    <strong>${item.accuracy_percentage || item.accuracy || 0}%</strong>
                    <small>độ chính xác</small>
                </div>
            </div>
        `;
    }).join('');
    
    container.innerHTML = html;
}

// Load initial data
loadGlobalLeaderboard();
loadTopics();

