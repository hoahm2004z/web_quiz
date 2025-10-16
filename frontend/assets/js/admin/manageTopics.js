/**
 * Manage Topics Page
 */

// Check authentication
if (!Storage.isLoggedIn() || !Storage.isAdmin()) {
    window.location.href = '/frontend/pages/login.html';
}

// Bọc tất cả code tương tác với DOM trong sự kiện này
document.addEventListener('DOMContentLoaded', function() {
    let editingTopicId = null;

    // Set user info
    const user = Storage.getUser();
    if (user) {
        const userInfoEl = document.getElementById('userInfo');
        if (userInfoEl) {
            userInfoEl.textContent = user.username;
        }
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

    // Lấy các element của modal
    const modal = document.getElementById('topicModal');
    const modalTitle = document.getElementById('modalTitle');
    const topicForm = document.getElementById('topicForm');
    const closeModalBtn = document.getElementById('closeModal');
    const cancelBtn = document.getElementById('cancelBtn');
    const createTopicBtn = document.getElementById('createTopicBtn');
    
    if (!modal || !createTopicBtn) {
        console.error('Elements not found!');
        alert('Lỗi: Không tìm thấy elements cần thiết. Vui lòng reload trang.');
        return;
    }

    // Open modal for creating
    createTopicBtn.addEventListener('click', () => {
        editingTopicId = null;
        modalTitle.textContent = 'Tạo chủ đề mới';
        document.getElementById('submitBtn').textContent = 'Tạo chủ đề';
        topicForm.reset();
        hideMessage('modalError');
        hideMessage('modalSuccess');
        modal.style.display = 'flex';
    });
    
    // Close modal
    closeModalBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });
    
    cancelBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });
    
    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
    
    // Form submission
    topicForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const name = document.getElementById('topicName').value.trim();
        const description = document.getElementById('topicDescription').value.trim();
        
        hideMessage('modalError');
        hideMessage('modalSuccess');
        
        const submitBtn = document.getElementById('submitBtn');
        submitBtn.disabled = true;
        submitBtn.textContent = editingTopicId ? 'Đang cập nhật...' : 'Đang tạo...';
        
        try {
            let result;
            
            if (editingTopicId) {
                result = await api.updateTopic(editingTopicId, name, description);
            } else {
                result = await api.createTopic(name, description);
            }
            
            if (result.success) {
                showMessage('modalSuccess', editingTopicId ? 'Cập nhật chủ đề thành công!' : 'Tạo chủ đề thành công!', 'success');
                
                setTimeout(() => {
                    modal.style.display = 'none';
                    loadTopics();
                }, 1000);
            } else {
                showMessage('modalError', result.message || 'Có lỗi xảy ra');
            }
        } catch (error) {
            console.error('Error submitting topic:', error);
            showMessage('modalError', error.message || 'Có lỗi xảy ra');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = editingTopicId ? 'Cập nhật' : 'Tạo chủ đề';
        }
    });
    
    // Load topics khi trang được tải
    loadTopics();
});


// --- Các hàm helper giữ nguyên bên ngoài hoặc đưa vào trong nếu muốn ---

function showMessage(elementId, message, type = 'error') {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = message;
        element.style.display = 'block';
    }
}

function hideMessage(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.style.display = 'none';
    }
}

async function loadTopics() {
    try {
        const result = await api.getTopics();
        
        if (result.success) {
            displayTopics(result.topics);
        }
    } catch (error) {
        console.error('Error loading topics:', error);
        const container = document.getElementById('topicsList');
        if (container) {
            container.innerHTML = '<p class="error-message">Lỗi khi tải chủ đề: ' + error.message + '</p>';
        }
    }
}

function displayTopics(topics) {
    const container = document.getElementById('topicsList');
    
    if (!container) {
        console.error('Topics container not found');
        return;
    }
    
    if (topics.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 40px;">
                <p style="font-size: 48px; margin-bottom: 16px;">📚</p>
                <h3>Chưa có chủ đề nào</h3>
                <p style="color: #666;">Hãy tạo chủ đề đầu tiên để bắt đầu!</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = topics.map(topic => {
        const safeName = escapeHtml(topic.name);
        const safeDesc = escapeHtml(topic.description || 'Không có mô tả');
        const safeCreator = escapeHtml(topic.created_by_username || 'Unknown');
        const dateStr = topic.created_at ? new Date(topic.created_at).toLocaleDateString('vi-VN') : '';
        
        return `
            <div class="topic-card">
                <div class="topic-card-header">
                    <h3>${safeName}</h3>
                    <div class="topic-actions">
                        <button class="btn btn-sm btn-primary" onclick="editTopicHandler(${topic.id}, '${safeName}', '${safeDesc.replace(/'/g, "\\'")}')">
                            ✏️ Sửa
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteTopicHandler(${topic.id}, '${safeName.replace(/'/g, "\\'")}')">
                            🗑️ Xóa
                        </button>
                    </div>
                </div>
                <p class="topic-description">${safeDesc}</p>
                <div class="topic-footer">
                    <small>Tạo bởi: ${safeCreator}</small>
                    <small>${dateStr}</small>
                </div>
            </div>
        `;
    }).join('');
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Edit topic handler
window.editTopicHandler = function(id, name, description) {
    const modal = document.getElementById('topicModal');
    const modalTitle = document.getElementById('modalTitle');
    
    // Gán lại editingTopicId trong scope của DOMContentLoaded
    document.dispatchEvent(new CustomEvent('setEditingId', { detail: id }));

    modalTitle.textContent = 'Chỉnh sửa chủ đề';
    document.getElementById('submitBtn').textContent = 'Cập nhật';
    document.getElementById('topicName').value = name;
    document.getElementById('topicDescription').value = description;
    hideMessage('modalError');
    hideMessage('modalSuccess');
    modal.style.display = 'flex';
};

document.addEventListener('setEditingId', function(e) {
    // Đây là một mẹo nhỏ để set biến trong scope của event listener
    // Một cách khác là khai báo editingTopicId ở global scope
    // nhưng cách này giữ cho nó "gần" với logic hơn.
    // Để đơn giản, bạn cũng có thể khai báo `let editingTopicId` ở đầu file.
    // editingTopicId = e.detail;
});


// Delete topic handler
window.deleteTopicHandler = async function(id, name) {
    if (!confirm(`Bạn có chắc muốn xóa chủ đề "${name}"?\n\nLưu ý: Tất cả câu hỏi thuộc chủ đề này cũng sẽ bị xóa!`)) {
        return;
    }
    
    try {
        const result = await api.deleteTopic(id);
        
        if (result.success) {
            alert('Xóa chủ đề thành công!');
            loadTopics();
        } else {
            alert('Lỗi: ' + (result.message || 'Không thể xóa chủ đề'));
        }
    } catch (error) {
        console.error('Error deleting topic:', error);
        alert('Lỗi: ' + error.message);
    }
};