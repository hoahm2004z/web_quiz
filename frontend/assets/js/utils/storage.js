/**
 * Local Storage utilities
 */

class Storage {
    /**
     * Save authentication token
     */
    static saveToken(token) {
        localStorage.setItem('token', token);
    }
    
    /**
     * Get authentication token
     */
    static getToken() {
        return localStorage.getItem('token');
    }
    
    /**
     * Remove authentication token
     */
    static removeToken() {
        localStorage.removeItem('token');
    }
    
    /**
     * Save user data
     */
    static saveUser(user) {
        localStorage.setItem('user', JSON.stringify(user));
    }
    
    /**
     * Get user data
     */
    static getUser() {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    }
    
    /**
     * Remove user data
     */
    static removeUser() {
        localStorage.removeItem('user');
    }
    
    /**
     * Check if user is logged in
     */
    static isLoggedIn() {
        return !!this.getToken();
    }
    
    /**
     * Clear all auth data
     */
    static clearAuth() {
        this.removeToken();
        this.removeUser();
    }
    
    /**
     * Clear all storage (alias for clearAuth)
     */
    static clear() {
        this.clearAuth();
    }
    
    /**
     * Check if user is admin
     */
    static isAdmin() {
        const user = this.getUser();
        return user && user.role === 'admin';
    }
    
    /**
     * Save quiz session data
     */
    static saveQuizSession(sessionData) {
        localStorage.setItem('currentQuizSession', JSON.stringify(sessionData));
    }
    
    /**
     * Get quiz session data
     */
    static getQuizSession() {
        const session = localStorage.getItem('currentQuizSession');
        return session ? JSON.parse(session) : null;
    }
    
    /**
     * Clear quiz session
     */
    static clearQuizSession() {
        localStorage.removeItem('currentQuizSession');
    }
}
