// ===== AUTENTIKASI & SESSION MANAGEMENT =====

/**
 * Cek apakah user sudah login
 * @returns {boolean} - True jika sudah login
 */
function checkAuth() {
    const token = localStorage.getItem('token');
    const namaPetugas = localStorage.getItem('nama_petugas');
    
    if (!token || !namaPetugas) {
        return false;
    }
    
    // Optional: Validasi token dengan server
    // validateToken(token);
    
    return true;
}

/**
 * Login user
 * @param {string} username - Username
 * @param {string} password - Password
 * @returns {Promise<boolean>} - True jika login berhasil
 */
async function login(username, password) {
    try {
        const response = await apiLogin(username, password);
        
        if (response.success && response.token) {
            // Simpan session data
            localStorage.setItem('token', response.token);
            localStorage.setItem('nama_petugas', response.nama_petugas || username);
            localStorage.setItem('level', response.level || 'admin');
            localStorage.setItem('username', username);
            localStorage.setItem('login_time', Date.now().toString());
            
            // Set expiry session (24 jam)
            const expiryTime = Date.now() + (24 * 60 * 60 * 1000);
            localStorage.setItem('session_expiry', expiryTime.toString());
            
            return true;
        } else {
            throw new Error(response.message || 'Login gagal');
        }
    } catch (error) {
        console.error('Login error:', error);
        throw error;
    }
}

/**
 * Logout user
 */
function logout() {
    // Clear session storage
    localStorage.removeItem('token');
    localStorage.removeItem('nama_petugas');
    localStorage.removeItem('level');
    localStorage.removeItem('username');
    localStorage.removeItem('login_time');
    localStorage.removeItem('session_expiry');
    
    // Redirect ke login
    window.location.href = 'login.html';
}

/**
 * Validasi token dengan server
 * @param {string} token - Token yang akan divalidasi
 * @returns {Promise<boolean>} - True jika token valid
 */
async function validateToken(token) {
    try {
        const response = await fetchWithJSONP(SCRIPT_URL, {
            action: 'validateToken',
            token: token
        });
        
        return response.valid === true;
    } catch (error) {
        console.error('Token validation error:', error);
        return false;
    }
}

/**
 * Cek apakah session sudah expired
 * @returns {boolean} - True jika session expired
 */
function isSessionExpired() {
    // Jika tidak ada token, anggap sudah logout (bukan expired)
    if (!localStorage.getItem('token')) {
        return false;
    }
    const expiryTime = localStorage.getItem('session_expiry');
    // Jika token ada tapi expiry belum di-set, anggap masih valid (set ulang 24 jam)
    if (!expiryTime) {
        const newExpiry = Date.now() + (24 * 60 * 60 * 1000);
        localStorage.setItem('session_expiry', newExpiry.toString());
        return false;
    }
    return Date.now() > parseInt(expiryTime);
}

/**
 * Auto logout jika session expired
 */
function checkSessionExpiry() {
    if (isSessionExpired()) {
        showToast('Session telah berakhir. Silakan login kembali.', 'warning');
        logout();
        return true;
    }
    return false;
}

/**
 * Extend session expiry
 */
function extendSession() {
    const expiryTime = Date.now() + (24 * 60 * 60 * 1000);
    localStorage.setItem('session_expiry', expiryTime.toString());
}

/**
 * Get current user info
 * @returns {object} - User information
 */
function getCurrentUser() {
    return {
        token: localStorage.getItem('token'),
        nama_petugas: localStorage.getItem('nama_petugas'),
        level: localStorage.getItem('level'),
        username: localStorage.getItem('username'),
        login_time: localStorage.getItem('login_time')
    };
}

/**
 * Cek apakah user memiliki level admin
 * @returns {boolean} - True jika admin
 */
function isAdmin() {
    const level = localStorage.getItem('level');
    return level === 'admin' || level === 'superadmin';
}

/**
 * Cek apakah user memiliki level petugas
 * @returns {boolean} - True jika petugas
 */
function isPetugas() {
    const level = localStorage.getItem('level');
    return level === 'petugas' || level === 'admin' || level === 'superadmin';
}

/**
 * Redirect berdasarkan level user
 */
function redirectByLevel() {
    const level = localStorage.getItem('level');
    
    if (!level) {
        window.location.href = 'login.html';
        return;
    }
    
    // Redirect ke halaman yang sesuai
    switch (level) {
        case 'admin':
        case 'superadmin':
            // Sudah di dashboard, tidak perlu redirect
            break;
        case 'petugas':
            // Petugas hanya bisa akses halaman tertentu
            if (!window.location.pathname.includes('tagihan.html') && 
                !window.location.pathname.includes('rekap.html')) {
                window.location.href = 'tagihan.html';
            }
            break;
        default:
            logout();
            break;
    }
}

/**
 * Setup auto-logout on inactivity
 * @param {number} timeout - Timeout in milliseconds (default: 30 menit)
 */
function setupAutoLogout(timeout = 30 * 60 * 1000) {
    let timeoutId;
    
    function resetTimer() {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
            showToast('Anda telah logout karena tidak ada aktivitas.', 'info');
            logout();
        }, timeout);
    }
    
    // Events yang akan reset timer
    const events = [
        'mousedown', 'mousemove', 'keypress', 'scroll', 
        'touchstart', 'click', 'keydown'
    ];
    
    events.forEach(event => {
        document.addEventListener(event, resetTimer, true);
    });
    
    // Start timer
    resetTimer();
    
    // Cleanup function (jika diperlukan)
    return function cleanup() {
        clearTimeout(timeoutId);
        events.forEach(event => {
            document.removeEventListener(event, resetTimer, true);
        });
    };
}

/**
 * Protect halaman yang memerlukan login
 * @param {string[]} allowedLevels - Level yang diizinkan akses halaman
 */
function protectPage(allowedLevels = ['admin', 'superadmin', 'petugas']) {
    // Cek apakah sudah login
    if (!checkAuth()) {
        window.location.href = 'login.html';
        return false;
    }
    
    // Cek session expiry
    if (checkSessionExpiry()) {
        return false;
    }
    
    // Cek level user
    const userLevel = localStorage.getItem('level');
    if (!allowedLevels.includes(userLevel)) {
        showToast('Anda tidak memiliki izin mengakses halaman ini.', 'error');
        window.location.href = 'dashboard.html';
        return false;
    }
    
    return true;
}

/**
 * Update UI berdasarkan status login
 */
function updateAuthUI() {
    const user = getCurrentUser();
    
    // Update nama petugas di sidebar
    const petugasNamaElement = document.getElementById('petugasNama');
    if (petugasNamaElement) {
        petugasNamaElement.textContent = user.nama_petugas || 'Petugas';
    }
    
    // Show/hide menu items berdasarkan level
    const navItems = document.querySelectorAll('.nav-item[data-level]');
    navItems.forEach(item => {
        const requiredLevel = item.dataset.level;
        if (requiredLevel && !hasAccessLevel(user.level, requiredLevel)) {
            item.style.display = 'none';
        }
    });
    
    // Update login/logout buttons
    updateAuthButtons();
}

/**
 * Cek apakah user memiliki akses ke level tertentu
 * @param {string} userLevel - Level user saat ini
 * @param {string} requiredLevel - Level yang dibutuhkan
 * @returns {boolean} - True jika memiliki akses
 */
function hasAccessLevel(userLevel, requiredLevel) {
    const levelHierarchy = {
        'superadmin': 3,
        'admin': 2,
        'petugas': 1
    };
    
    const userLevelNum = levelHierarchy[userLevel] || 0;
    const requiredLevelNum = levelHierarchy[requiredLevel] || 0;
    
    return userLevelNum >= requiredLevelNum;
}

/**
 * Update auth buttons di UI
 */
function updateAuthButtons() {
    const loginButtons = document.querySelectorAll('.btn-login');
    const logoutButtons = document.querySelectorAll('.btn-logout');
    const userMenu = document.querySelectorAll('.user-menu');
    
    const isLoggedIn = checkAuth();
    const user = getCurrentUser();
    
    // Show/hide login buttons
    loginButtons.forEach(btn => {
        btn.style.display = isLoggedIn ? 'none' : 'inline-flex';
    });
    
    // Show/hide logout buttons
    logoutButtons.forEach(btn => {
        btn.style.display = isLoggedIn ? 'inline-flex' : 'none';
    });
    
    // Update user menu
    userMenu.forEach(menu => {
        if (isLoggedIn) {
            menu.style.display = 'block';
            const userNameElement = menu.querySelector('.user-name');
            if (userNameElement) {
                userNameElement.textContent = user.nama_petugas || 'User';
            }
        } else {
            menu.style.display = 'none';
        }
    });
}

/**
 * Setup auth untuk semua halaman
 */
function setupAuth() {
    // Cek session expiry setiap menit
    setInterval(() => {
        checkSessionExpiry();
    }, 60 * 1000);
    
    // Setup auto-logout
    setupAutoLogout();
    
    // Update UI
    updateAuthUI();
    
    // Setup logout buttons
    const logoutButtons = document.querySelectorAll('#logoutBtn, .btn-logout');
    logoutButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            if (confirm('Apakah Anda yakin ingin logout?')) {
                logout();
            }
        });
    });
}

/**
 * Change password
 * @param {string} currentPassword - Password saat ini
 * @param {string} newPassword - Password baru
 * @returns {Promise<boolean>} - True jika berhasil
 */
async function changePassword(currentPassword, newPassword) {
    try {
        const user = getCurrentUser();
        
        const response = await postWithData(SCRIPT_URL, {
            action: 'changePassword',
            username: user.username,
            current_password: currentPassword,
            new_password: newPassword,
            token: user.token
        });
        
        if (response.success) {
            showToast('Password berhasil diubah!', 'success');
            return true;
        } else {
            throw new Error(response.message || 'Gagal mengubah password');
        }
    } catch (error) {
        console.error('Change password error:', error);
        showToast(error.message || 'Gagal mengubah password', 'error');
        return false;
    }
}

/**
 * Setup password change form
 * @param {string} formId - ID form password change
 */
function setupPasswordChangeForm(formId) {
    const form = document.getElementById(formId);
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        // Validasi
        if (newPassword !== confirmPassword) {
            showToast('Password baru dan konfirmasi tidak cocok!', 'error');
            return;
        }
        
        if (newPassword.length < 6) {
            showToast('Password minimal 6 karakter!', 'error');
            return;
        }
        
        // Disable form
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Menyimpan...';
        
        try {
            const success = await changePassword(currentPassword, newPassword);
            if (success) {
                form.reset();
            }
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    });
}

// Initialize auth saat DOM loaded
document.addEventListener('DOMContentLoaded', function() {
    // Skip untuk halaman login dan cek-tagihan
    if (window.location.pathname.includes('login.html') || 
        window.location.pathname.includes('cek-tagihan.html')) {
        return;
    }
    
    setupAuth();
});

// Export untuk module system
// export {
//     checkAuth,
//     login,
//     logout,
//     getCurrentUser,
//     protectPage,
//     // ... fungsi lainnya
// };
