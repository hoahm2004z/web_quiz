/**
 * Authentication logic
 */

// Check if already logged in
if (Storage.isLoggedIn()) {
    const user = Storage.getUser();
    if (user && user.role === 'admin') {
        window.location.href = '/frontend/pages/admin/dashboard.html';
    } else {
        window.location.href = '/frontend/pages/user/home.html';
    }
}

// Login Form
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        
        Helpers.hideError('errorMessage');
        Helpers.disableButton('loginBtn', 'Đang đăng nhập...');
        
        try {
            const result = await api.login(username, password);
            
            if (result.success) {
                // Save token and user data
                Storage.saveToken(result.token);
                Storage.saveUser(result.user);
                api.setToken(result.token);
                
                // Redirect based on role
                if (result.user.role === 'admin') {
                    Helpers.redirect('/frontend/pages/admin/dashboard.html', 500);
                } else {
                    Helpers.redirect('/frontend/pages/user/home.html', 500);
                }
            }
        } catch (error) {
            Helpers.showError('errorMessage', error.message);
            Helpers.enableButton('loginBtn');
        }
    });
}

// Register Form
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const role = document.getElementById('role').value;
        
        Helpers.hideError('errorMessage');
        
        // Validation
        if (!Helpers.validateEmail(email)) {
            Helpers.showError('errorMessage', 'Email không hợp lệ');
            return;
        }
        
        if (!Helpers.validatePassword(password)) {
            Helpers.showError('errorMessage', 'Mật khẩu phải có ít nhất 6 ký tự');
            return;
        }
        
        if (password !== confirmPassword) {
            Helpers.showError('errorMessage', 'Mật khẩu xác nhận không khớp');
            return;
        }
        
        Helpers.disableButton('registerBtn', 'Đang đăng ký...');
        
        try {
            const result = await api.register(username, email, password, role);
            
            if (result.success) {
                Helpers.showSuccess('errorMessage', 'Đăng ký thành công! Đang chuyển hướng...');
                Helpers.redirect('/frontend/pages/login.html', 1500);
            }
        } catch (error) {
            Helpers.showError('errorMessage', error.message);
            Helpers.enableButton('registerBtn');
        }
    });
}

