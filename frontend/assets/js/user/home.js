/**
 * User Home Page
 */

// Check authentication
if (!Storage.isLoggedIn()) {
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

// Load user stats
async function loadUserStats() {
    try {
        const result = await api.getUserStats();
        
        if (result.success) {
            const stats = result.stats.overall;
            
            document.getElementById('totalSessions').textContent = stats.total_sessions || 0;
            document.getElementById('totalPoints').textContent = stats.total_points || 0;
            document.getElementById('accuracy').textContent = (stats.accuracy_percentage || 0) + '%';
            document.getElementById('avgPoints').textContent = Math.round(stats.avg_points_per_session || 0);
        }
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Join quiz form
const joinQuizForm = document.getElementById('joinQuizForm');
if (joinQuizForm) {
    joinQuizForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const sessionCode = document.getElementById('sessionCode').value.trim().toUpperCase();
        
        Helpers.hideError('errorMessage');
        
        if (!sessionCode) {
            Helpers.showError('errorMessage', 'Vui lòng nhập mã phiên');
            return;
        }
        
        try {
            const result = await api.joinQuiz(sessionCode);
            
            if (result.success) {
                // Save session data
                Storage.saveCurrentSession(result.session);
                
                // Redirect to quiz page
                window.location.href = `/frontend/pages/user/quiz.html?session=${result.session.id}`;
            }
        } catch (error) {
            Helpers.showError('errorMessage', error.message);
        }
    });
}

// Load stats on page load
loadUserStats();

