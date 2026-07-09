(function () {
    function initApp() {
        const savedAuth = localStorage.getItem(window.AUTH_STORAGE_KEY || 'pklAuth');
        if (savedAuth) {
            try {
                const parsed = JSON.parse(savedAuth);
                if (parsed && parsed.role) {
                    window.showAppShell();
                    window.switchRole(parsed.role);
                    return;
                }
            } catch (error) {
                console.warn('Sesi login rusak, tampilkan form login.', error);
            }
        }
        window.showLoginScreen();
    }

    window.addEventListener('DOMContentLoaded', initApp);
})();
