(function (global) {
    const AUTH_STORAGE_KEY = 'pklAuth';

    function showAppShell() {
        document.getElementById('auth-screen').classList.add('hidden');
        document.getElementById('app-shell').classList.remove('hidden');
    }

    function showLoginScreen() {
        document.getElementById('app-shell').classList.add('hidden');
        document.getElementById('auth-screen').classList.remove('hidden');
    }

    function handleLogin() {
        const username = document.getElementById('login-username').value.trim();
        const password = document.getElementById('login-password').value;

        if (!username || !password) {
            Swal.fire({
                icon: 'warning',
                title: 'Input tidak lengkap',
                text: 'Username dan password harus diisi.',
                confirmButtonColor: '#2563eb'
            });
            return;
        }

        MockDataService.login(username, password)
            .then((resp) => {
                if (resp && resp.status === 'success' && resp.data && resp.data.user) {
                    const user = resp.data.user;
                    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({
                        role: user.role,
                        username: user.username,
                        name: user.name || '',
                        status: user.status || 'active'
                    }));
                    showAppShell();
                    if (global.switchRole) {
                        global.switchRole(user.role);
                    }
                    Swal.fire({
                        icon: 'success',
                        title: 'Login Berhasil',
                        text: `Selamat datang, ${user.name || user.role}.`,
                        confirmButtonColor: '#2563eb'
                    });
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: 'Login Gagal',
                        text: resp?.message || 'Username atau password tidak cocok.',
                        confirmButtonColor: '#dc2626'
                    });
                }
            })
            .catch((error) => {
                Swal.fire({
                    icon: 'error',
                    title: 'Login Gagal',
                    text: error?.message || 'Tidak dapat terhubung ke server.',
                    confirmButtonColor: '#dc2626'
                });
            });
    }

    function handleLogout() {
        Swal.fire({
            title: 'Keluar Sistem?',
            text: 'Anda harus login kembali untuk masuk.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#2563eb',
            cancelButtonColor: '#dc2626',
            confirmButtonText: 'Ya, Keluar',
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                localStorage.removeItem(AUTH_STORAGE_KEY);
                document.getElementById('login-username').value = '';
                document.getElementById('login-password').value = '';
                showLoginScreen();
            }
        });
    }

    function handleResetPassword() {
        Swal.fire({
            title: 'Reset Password',
            text: 'Silakan hubungi administrator sekolah untuk mengatur ulang password akun Anda.',
            icon: 'info',
            confirmButtonColor: '#2563eb'
        });
    }

    global.AUTH_STORAGE_KEY = AUTH_STORAGE_KEY;
    global.handleLogin = handleLogin;
    global.handleLogout = handleLogout;
    global.handleResetPassword = handleResetPassword;
    global.showAppShell = showAppShell;
    global.showLoginScreen = showLoginScreen;
})(window);
