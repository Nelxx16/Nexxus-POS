// ==================== AUTHENTICATION MODULE ====================

const Auth = {
    currentUser: null,
    isLoggedIn: false,

    login(username, password) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                if (username && username.trim() !== '' && password && password.trim() !== '') {
                    this.currentUser = {
                        id: 'usr_' + Date.now(),
                        name: username,
                        role: 'admin',
                        avatar: username.charAt(0).toUpperCase(),
                        loginTime: new Date().toISOString()
                    };
                    this.isLoggedIn = true;
                    localStorage.setItem('pos_user', JSON.stringify(this.currentUser));
                    resolve(this.currentUser);
                } else {
                    reject(new Error('Usuario y contraseña son requeridos'));
                }
            }, 300);
        });
    },

    logout() {
        this.currentUser = null;
        this.isLoggedIn = false;
        // No borrar localStorage de caja, solo la sesión de usuario
        localStorage.removeItem('pos_user');
    },

    checkSession() {
        const savedUser = localStorage.getItem('pos_user');
        if (savedUser) {
            try {
                this.currentUser = JSON.parse(savedUser);
                this.isLoggedIn = true;
                return true;
            } catch (e) {
                return false;
            }
        }
        return false;
    },

    getCurrentUser() {
        return this.currentUser;
    }
};