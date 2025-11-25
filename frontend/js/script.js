// Global variables
let currentUser = null;
let chatMessages = [];
let aiSuggestions = [];

// Utility functions for safe operations
function safeJSONParse(jsonString, defaultValue = null) {
    try {
        return JSON.parse(jsonString);
    } catch (error) {
        console.error('JSON parse error:', error);
        return defaultValue;
    }
}

function safeLocalStorageGet(key, defaultValue = null) {
    try {
        const item = localStorage.getItem(key);
        return item !== null ? safeJSONParse(item, defaultValue) : defaultValue;
    } catch (error) {
        console.error('LocalStorage get error:', error);
        return defaultValue;
    }
}

function safeLocalStorageSet(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.error('LocalStorage set error:', error);
        showNotification('ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่อีกครั้ง', 'error');
        return false;
    }
}

// Custom Confirmation Dialog
function showConfirmDialog(message, onConfirm, onCancel = null) {
    const modal = document.getElementById('confirmModal');
    const messageEl = document.getElementById('confirmMessage');
    const okBtn = document.getElementById('confirmOkBtn');
    const cancelBtn = document.getElementById('confirmCancelBtn');
    
    if (!modal || !messageEl || !okBtn || !cancelBtn) {
        // Fallback to browser confirm if modal elements not found
        if (confirm(message)) {
            if (typeof onConfirm === 'function') {
                onConfirm();
            }
        } else {
            if (typeof onCancel === 'function') {
                onCancel();
            }
        }
        return;
    }
    
    messageEl.textContent = message;
    modal.style.display = 'flex';
    
    // Remove existing event listeners
    const newOkBtn = okBtn.cloneNode(true);
    const newCancelBtn = cancelBtn.cloneNode(true);
    okBtn.parentNode.replaceChild(newOkBtn, okBtn);
    cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);
    
    newOkBtn.addEventListener('click', function() {
        modal.style.display = 'none';
        if (typeof onConfirm === 'function') {
            onConfirm();
        }
    });
    
    newCancelBtn.addEventListener('click', function() {
        modal.style.display = 'none';
        if (typeof onCancel === 'function') {
            onCancel();
        }
    });
    
    // Close on backdrop click
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.style.display = 'none';
            if (typeof onCancel === 'function') {
                onCancel();
            }
        }
    });
}

// Notification function (moved to top)
function showNotification(message, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'custom-notification';
    
    // Set background color based on type
    let bgColor, icon, iconClass;
    if (type === 'error') {
        bgColor = '#dc3545';
        icon = '<i class="fas fa-times-circle"></i>';
        iconClass = 'error-icon';
    } else if (type === 'info') {
        bgColor = '#17a2b8';
        icon = '<i class="fas fa-info-circle"></i>';
        iconClass = 'info-icon';
    } else {
        bgColor = '#4a90e2';
        icon = '<i class="fas fa-check-circle"></i>';
        iconClass = 'success-icon';
    }
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, ${bgColor} 0%, ${bgColor}dd 100%);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 12px;
        box-shadow: 0 8px 24px rgba(0,0,0,0.4);
        z-index: 10000;
        animation: slideInNotification 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        max-width: 350px;
        font-size: 14px;
        line-height: 1.5;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        border-left: 4px solid rgba(255,255,255,0.3);
    `;
    
    notification.innerHTML = `
        <div class="notification-icon" style="font-size: 1.5rem; opacity: 0.9;">
            ${icon}
        </div>
        <div class="notification-message" style="flex: 1;">
            ${message}
        </div>
        <button class="notification-close" onclick="this.parentElement.remove()" style="background: none; border: none; color: white; cursor: pointer; font-size: 1.2rem; opacity: 0.7; padding: 0; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;">
            <i class="fas fa-times"></i>
        </button>
    `;

    document.body.appendChild(notification);

    // Remove notification after 4 seconds (or longer for logout)
    const duration = message.includes('ออกจากระบบ') ? 2000 : 4000;
    setTimeout(() => {
        notification.style.animation = 'slideOutNotification 0.3s ease';
        setTimeout(() => {
            if (notification.parentElement) {
            notification.remove();
            }
        }, 300);
    }, duration);
}

// Loading Spinner Functions
function showLoading(message = 'กำลังโหลด...') {
    const overlay = document.createElement('div');
    overlay.className = 'loading-overlay';
    overlay.id = 'loadingOverlay';
    overlay.innerHTML = `
        <div class="loading-container">
            <div class="loading-spinner large"></div>
            <div class="loading-text">${message}</div>
        </div>
    `;
    document.body.appendChild(overlay);
    return overlay;
}

function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => {
            overlay.remove();
        }, 300);
    }
}

function setButtonLoading(button, isLoading, originalText = null) {
    if (!button) return;
    
    if (isLoading) {
        if (!originalText) {
            button.dataset.originalText = button.textContent || button.innerHTML;
        }
        button.classList.add('loading-btn');
        button.disabled = true;
        button.innerHTML = `<span class="loading-spinner small"></span> ${button.dataset.originalText}`;
    } else {
        button.classList.remove('loading-btn');
        button.disabled = false;
        button.innerHTML = button.dataset.originalText || originalText || button.innerHTML;
    }
}

// Input Validation Functions
function validateInput(input, rules = {}) {
    const value = input.value.trim();
    const errors = [];
    
    // Required validation
    if (rules.required && !value) {
        errors.push('กรุณากรอกข้อมูลนี้');
    }
    
    // Min length validation
    if (rules.minLength && value.length < rules.minLength) {
        errors.push(`กรุณากรอกอย่างน้อย ${rules.minLength} ตัวอักษร`);
    }
    
    // Max length validation
    if (rules.maxLength && value.length > rules.maxLength) {
        errors.push(`กรุณากรอกไม่เกิน ${rules.maxLength} ตัวอักษร`);
    }
    
    // Email validation
    if (rules.email && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            errors.push('รูปแบบอีเมลไม่ถูกต้อง');
        }
    }
    
    // Password validation
    if (rules.password && value) {
        if (value.length < 6) {
            errors.push('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
        }
    }
    
    // Custom validation
    if (rules.custom && typeof rules.custom === 'function') {
        const customError = rules.custom(value);
        if (customError) {
            errors.push(customError);
        }
    }
    
    return {
        isValid: errors.length === 0,
        errors: errors
    };
}

function showInputError(input, message) {
    const formGroup = input.closest('.form-group');
    if (!formGroup) return;
    
    formGroup.classList.add('error');
    
    // Remove existing error message
    const existingError = formGroup.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }
    
    // Add error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
    formGroup.appendChild(errorDiv);
}

function clearInputError(input) {
    const formGroup = input.closest('.form-group');
    if (!formGroup) return;
    
    formGroup.classList.remove('error');
    const errorMessage = formGroup.querySelector('.error-message');
    if (errorMessage) {
        errorMessage.remove();
    }
}

function showInputSuccess(input, message) {
    const formGroup = input.closest('.form-group');
    if (!formGroup) return;
    
    // Remove existing success message
    const existingSuccess = formGroup.querySelector('.success-message');
    if (existingSuccess) {
        existingSuccess.remove();
    }
    
    // Add success message
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;
    formGroup.appendChild(successDiv);
}

// Add CSS for notification animations and loading
const notificationStyles = `
<style>
@keyframes slideIn {
    from {
        transform: translateX(100%);
        opacity: 0;
    }
    to {
        transform: translateX(0);
        opacity: 1;
    }
}

@keyframes slideOut {
    from {
        transform: translateX(0);
        opacity: 1;
    }
    to {
        transform: translateX(100%);
        opacity: 0;
    }
}

@keyframes slideInNotification {
    from {
        transform: translateX(400px) scale(0.8);
        opacity: 0;
    }
    to {
        transform: translateX(0) scale(1);
        opacity: 1;
    }
}

@keyframes slideOutNotification {
    from {
        transform: translateX(0) scale(1);
        opacity: 1;
    }
    to {
        transform: translateX(400px) scale(0.8);
        opacity: 0;
    }
}

@keyframes fadeOut {
    from {
        opacity: 1;
    }
    to {
        opacity: 0;
    }
}
</style>
`;

// Inject notification styles
document.head.insertAdjacentHTML('beforeend', notificationStyles);

// Keyboard Shortcuts
function initializeKeyboardShortcuts() {
    document.addEventListener('keydown', function(e) {
        // Ctrl/Cmd + K: Focus search
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            const searchInput = document.querySelector('.search-bar input, .search-container input, #searchInput');
            if (searchInput) {
                searchInput.focus();
            }
        }
        
        // Escape: Close modals
        if (e.key === 'Escape') {
            const modals = document.querySelectorAll('.modal');
            modals.forEach(modal => {
                if (modal.style.display === 'flex') {
                    modal.style.display = 'none';
                }
            });
        }
        
        // Ctrl/Cmd + /: Show keyboard shortcuts help
        if ((e.ctrlKey || e.metaKey) && e.key === '/') {
            e.preventDefault();
            showKeyboardShortcutsHelp();
        }
    });
}

function showKeyboardShortcutsHelp() {
    const shortcuts = [
        { key: 'Ctrl/Cmd + K', desc: 'ค้นหา' },
        { key: 'Esc', desc: 'ปิด Modal' },
        { key: 'Ctrl/Cmd + /', desc: 'แสดงคีย์บอร์ดช็อตคัท' }
    ];
    
    let helpText = 'คีย์บอร์ดช็อตคัท:\n\n';
    shortcuts.forEach(s => {
        helpText += `${s.key}: ${s.desc}\n`;
    });
    
    showNotification(helpText, 'info');
}

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    initializeKeyboardShortcuts();
    
    // Request notification permission
    if ('Notification' in window) {
        requestNotificationPermission();
    }
    
    // Initialize data user page if on data-user.html
    if (window.location.pathname.includes('data-user.html') || window.location.pathname.includes('pages/data-user.html')) {
        initializeDataUserPage();
    }
});

function initializeApp() {
    // Check if user is logged in
    try {
        currentUser = safeLocalStorageGet('currentUser', null);
        if (currentUser) {
            if (window.location.pathname.includes('index.html') || window.location.pathname.includes('pages/index.html') || window.location.pathname === '/') {
                window.location.href = "dashboard.html";
                return;
            }
        } else {
            // Redirect to login if not logged in (except for login/register pages)
            const path = window.location.pathname;
            if (!path.includes('index.html') && !path.includes('pages/index.html') && !path.includes('register.html') && !path.includes('pages/register.html')) {
                window.location.href = "index.html";
                return;
            }
        }
    } catch (error) {
        console.error('App initialization error:', error);
        // If error occurs, redirect to login
        if (!window.location.pathname.includes('index.html') && !window.location.pathname.includes('pages/index.html') && !window.location.pathname.includes('register.html') && !window.location.pathname.includes('pages/register.html')) {
            window.location.href = "index.html";
            return;
        }
    }

    // Initialize forms
    initializeLoginForm();
    initializeRegisterForm();
    initializeDashboard();
    initializeChat();
    initializeAppMenu(); // Now works on all pages
    initializeNewModals();
    
    // Handle pending menu action after page load
    const pendingAction = sessionStorage.getItem('pendingMenuAction');
    if (pendingAction && (window.location.pathname.includes('dashboard.html') || window.location.pathname.includes('pages/dashboard.html'))) {
        sessionStorage.removeItem('pendingMenuAction');
        setTimeout(() => {
            if (typeof handleMenuAction === 'function') {
                handleMenuAction(pendingAction);
            }
        }, 300);
    }
}

// Login Form
function initializeLoginForm() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
}

function handleLogin(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const usernameInput = e.target.querySelector('input[name="username"]');
    const passwordInput = e.target.querySelector('input[name="password"]');
    
    // Clear previous errors
    clearInputError(usernameInput);
    clearInputError(passwordInput);
    
    const username = usernameInput?.value.trim() || '';
    const password = passwordInput?.value || '';
    
    // Validate inputs
    const usernameValidation = validateInput(usernameInput, { required: true, minLength: 3 });
    const passwordValidation = validateInput(passwordInput, { required: true, minLength: 3 });
    
    if (!usernameValidation.isValid) {
        showInputError(usernameInput, usernameValidation.errors[0]);
        return;
    }
    
    if (!passwordValidation.isValid) {
        showInputError(passwordInput, passwordValidation.errors[0]);
        return;
    }
    
    const loginBtn = e.target.querySelector('button[type="submit"]');
    setButtonLoading(loginBtn, true);
    
    // Try to login via API first
    fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            username: username,
            password: password
        })
    })
    .then(response => {
        if (response.ok) {
            return response.json();
        } else {
            return response.json().then(err => {
                throw new Error(err.error || 'Login failed');
            });
        }
    })
    .then(data => {
        // Store token and user data
        if (data.token) {
            localStorage.setItem('token', data.token);
        }
        
        if (data.user) {
            currentUser = {
                id: data.user.id,
                username: data.user.username,
                email: data.user.email || username + '@example.com',
                role: data.user.role || 'admin',
                companyId: data.user.companyId,
                storeId: data.user.storeId,
                isOnline: true,
                lastLogin: new Date().toISOString()
            };
            safeLocalStorageSet('currentUser', currentUser);
        }
        
        setButtonLoading(loginBtn, false);
        showNotification('เข้าสู่ระบบสำเร็จ', 'success');
        
        // Redirect to dashboard
        setTimeout(() => {
            window.location.href = "dashboard.html";
        }, 500);
    })
    .catch(error => {
        console.error('API Login error:', error);
        
        // Fallback: Use localStorage if API fails
        try {
            const users = safeLocalStorageGet('users', []);
            let user = users.find(u => u.username === username);
            
            if (!user) {
                // Create new user if not exists
                user = {
                    id: Date.now(),
                    username: username,
                    email: username + '@example.com',
                    password: password,
                    role: 'admin',
                    companyName: '',
                    storeName: '',
                    isOnline: true,
                    createdAt: new Date().toISOString(),
                    lastLogin: new Date().toISOString()
                };
                users.push(user);
                safeLocalStorageSet('users', users);
            } else {
                // Update existing user
                user.isOnline = true;
                user.lastLogin = new Date().toISOString();
                const userIndex = users.findIndex(u => u.id === user.id);
                if (userIndex !== -1) {
                    users[userIndex] = user;
                    safeLocalStorageSet('users', users);
                }
            }
            
            // Set current user
            currentUser = user;
            safeLocalStorageSet('currentUser', user);
            
            // Create a mock token for local storage mode
            const mockToken = 'mock_token_' + Date.now() + '_' + user.id;
            localStorage.setItem('token', mockToken);
            
            setButtonLoading(loginBtn, false);
            showNotification('เข้าสู่ระบบสำเร็จ (โหมดออฟไลน์)', 'success');
            
            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 500);
        } catch (fallbackError) {
            console.error('Fallback login error:', fallbackError);
            showNotification('เกิดข้อผิดพลาดในการเข้าสู่ระบบ', 'error');
            setButtonLoading(loginBtn, false);
        }
    });
}

// Register Form
function initializeRegisterForm() {
    const registerForm = document.getElementById('registerForm');
    const roleSelect = document.getElementById('role');
    
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
    
    if (roleSelect) {
        roleSelect.addEventListener('change', handleRoleChange);
    }
}

function handleRoleChange(e) {
    const role = e.target.value;
    const companyGroup = document.getElementById('companyGroup');
    const storeGroup = document.getElementById('storeGroup');
    
    // Show/hide company and store fields based on role
    if (role === 'admin' || role === 'agent' || role === 'superadmin') {
        companyGroup.style.display = 'block';
        storeGroup.style.display = 'block';
    } else {
        companyGroup.style.display = 'none';
        storeGroup.style.display = 'none';
    }
}

function handleRegister(e) {
    e.preventDefault();
    const usernameInput = e.target.querySelector('input[name="username"]');
    const emailInput = e.target.querySelector('input[name="email"]');
    const passwordInput = e.target.querySelector('input[name="password"]');
    const confirmPasswordInput = e.target.querySelector('input[name="confirmPassword"]');
    
    // Clear previous errors
    [usernameInput, emailInput, passwordInput, confirmPasswordInput].forEach(input => {
        if (input) clearInputError(input);
    });
    
    const username = usernameInput?.value.trim() || '';
    const email = emailInput?.value.trim() || '';
    const password = passwordInput?.value || '';
    const confirmPassword = confirmPasswordInput?.value || '';
    
    // Validate inputs
    const usernameValidation = validateInput(usernameInput, { required: true, minLength: 3 });
    const emailValidation = validateInput(emailInput, { required: true, email: true });
    const passwordValidation = validateInput(passwordInput, { required: true, password: true });
    
    if (!usernameValidation.isValid) {
        showInputError(usernameInput, usernameValidation.errors[0]);
        return;
    }

    if (!emailValidation.isValid) {
        showInputError(emailInput, emailValidation.errors[0]);
        return;
    }

    if (!passwordValidation.isValid) {
        showInputError(passwordInput, passwordValidation.errors[0]);
        return;
    }

    // Check password match
    if (password !== confirmPassword) {
        showInputError(confirmPasswordInput, 'รหัสผ่านไม่ตรงกัน');
            return;
        }
    
    const registerBtn = e.target.querySelector('button[type="submit"]');
    setButtonLoading(registerBtn, true);
    
    // Simulate loading
    setTimeout(() => {
        try {
            // Check if username already exists
            const users = safeLocalStorageGet('users', []);
            const existingUser = users.find(u => u.username === username);
            if (existingUser) {
                showInputError(usernameInput, 'ชื่อผู้ใช้นี้ถูกใช้งานแล้ว');
                setButtonLoading(registerBtn, false);
                return;
    }

    // Create user object
    const user = {
        id: Date.now(),
        username: username,
        email: email,
                password: password,
                role: 'admin',
                companyName: '',
                storeName: '',
        isOnline: true,
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString()
    };

    // Save user to localStorage
    users.push(user);
            safeLocalStorageSet('users', users);

    // Set current user and redirect to dashboard
    currentUser = user;
            safeLocalStorageSet('currentUser', user);

            showNotification('สมัครสมาชิกสำเร็จ! กำลังเข้าสู่ระบบ...', 'success');
    
            setButtonLoading(registerBtn, false);
            
            // Redirect to dashboard
    setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 1000);
        } catch (error) {
            console.error('Register error:', error);
            showNotification('เกิดข้อผิดพลาดในการสมัครสมาชิก', 'error');
            setButtonLoading(registerBtn, false);
        }
    }, 800);
}

// Dashboard
function initializeDashboard() {
    if (window.location.pathname.includes('dashboard.html') || window.location.pathname.includes('pages/dashboard.html')) {
        // Check if user is logged in
        if (!currentUser) {
            window.location.href = "index.html";
            return;
        }
        
        loadUserProfile();
        loadChatChannels();
        initializeNotifications();
    }
    // Initialize user dropdown for all pages
        initializeUserDropdown();
}

function initializeAppMenu() {
    // Initialize menu for all pages, not just dashboard
    const menu = document.getElementById('appMenu');
    if (!menu) return;
    
    // Set active menu item based on current page
    setActiveMenuItem();
    
    const buttons = menu.querySelectorAll('.menu-btn');
    buttons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const action = this.dataset.action;
            
            // If on dashboard page, use handleMenuAction
            if ((window.location.pathname.includes('dashboard.html') || window.location.pathname.includes('pages/dashboard.html')) && typeof handleMenuAction === 'function') {
                handleMenuAction(action);
            } else {
                // For other pages, use redirect navigation
                handleMenuNavigation(action);
            }
        });
    });
}

function setActiveMenuItem() {
    const menu = document.getElementById('appMenu');
    if (!menu) return;
    
    const buttons = menu.querySelectorAll('.menu-btn');
    const currentPath = window.location.pathname;
    
    buttons.forEach(btn => {
        btn.classList.remove('active');
        const action = btn.dataset.action;
        
        // Set active based on current page
        if ((currentPath.includes('inbox.html') || window.location.pathname.includes('pages/inbox.html')) && action === 'inbox') {
            btn.classList.add('active');
        } else if ((currentPath.includes('data-user.html') || window.location.pathname.includes('pages/data-user.html')) && action === 'customer-data') {
            btn.classList.add('active');
        }
        // Dashboard page shows no active state by default (placeholder content)
    });
}

// Navigation handler for menu buttons across all pages
function handleMenuNavigation(action) {
    switch(action) {
        case 'inbox':
            if (!window.location.pathname.includes('inbox.html') && !window.location.pathname.includes('pages/inbox.html')) {
                window.location.href = "inbox.html";
            }
            break;
        case 'customer-data':
            if (!window.location.pathname.includes('data-user.html') && !window.location.pathname.includes('pages/data-user.html')) {
                window.location.href = "data-user.html";
            }
            break;
            case 'customer-tags':
            case 'admin-notes':
            case 'templates':
            case 'team-permissions':
            case 'token-report':
            case 'chat-reports':
            case 'conversation-archive':
            case 'ai-prompts':
                // Redirect to dashboard for modal features
                if (!window.location.pathname.includes('dashboard.html') && !window.location.pathname.includes('pages/dashboard.html')) {
                    window.location.href = "dashboard.html";
                    // Store action to trigger after page load
                    sessionStorage.setItem('pendingMenuAction', action);
                }
                break;
        default:
            if (!window.location.pathname.includes('dashboard.html') && !window.location.pathname.includes('pages/dashboard.html')) {
                window.location.href = "dashboard.html";
            }
            break;
    }
}

function handleMenuAction(action) {
    switch(action) {
        case 'inbox':
            window.location.href = "inbox.html";
            break;
        case 'customer-tags':
            openCustomerTagsModal();
            break;
        case 'admin-notes':
            openAdminNotesModal();
            break;
        case 'templates':
            openTemplateModal();
            break;
        case 'customer-data':
            window.location.href = "data-user.html";
            break;
        case 'team-permissions':
            openTeamPermissionsModal();
            break;
        case 'token-report':
        case 'chat-reports':
            openReportsModal();
            break;
        case 'conversation-archive':
            openConversationArchiveModal();
            break;
        case 'ai-prompts':
            openAiPromptsModal();
            break;
        case 'quick-replies':
            if (typeof quickRepliesManager !== 'undefined' && quickRepliesManager) {
                quickRepliesManager.togglePanel();
            } else {
                showNotification('กำลังโหลด Quick Replies...', 'info');
            }
            break;
        case 'sla-management':
            openSLAManagementModal();
            break;
        case 'knowledge-base':
            window.location.href = "knowledge-base.html";
            break;
        case 'priority-queue':
            openPriorityQueueModal();
            break;
        default:
            break;
    }
}

function loadUserProfile() {
    if (currentUser) {
        const usernameElement = document.getElementById('currentUser');
        if (usernameElement) {
            usernameElement.textContent = currentUser.username;
        }
    }
}

function loadChatChannels() {
    // Mock data for channels
    const channels = [
        { name: 'Facebook Messenger', icon: 'fab fa-facebook-messenger', unread: 3 },
        { name: 'WhatsApp', icon: 'fab fa-whatsapp', unread: 1 },
        { name: 'LINE', icon: 'fab fa-line', unread: 0 },
        { name: 'Website Chat', icon: 'fas fa-globe', unread: 2 }
    ];

    // This would be populated dynamically in a real app
}


// Chat functionality
function initializeChat() {
    if (window.location.pathname.includes('dashboard.html') || window.location.pathname.includes('pages/dashboard.html')) {
        const sendBtn = document.getElementById('sendBtn');
        const messageInput = document.getElementById('messageInput');
        const searchInput = document.getElementById('searchInput');

        if (sendBtn) {
            sendBtn.addEventListener('click', sendMessage);
        }

        if (messageInput) {
            messageInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                }
            });
        }

        if (searchInput) {
            searchInput.addEventListener('input', handleSearch);
        }

        // Initialize all modals
        initializeAIModal();
        initializeTemplateModal();
        initializeCustomerInfoModal();
        initializeNoteModal();
        initializeFileUploadModal();
        
        // Initialize channel and status filters
        initializeChannelFilters();
        initializeStatusFilters();
        
        // Load initial messages
        loadInitialMessages();
    }
}

function sendMessage() {
    const messageInput = document.getElementById('messageInput');
    const message = messageInput.value.trim();

    if (message && currentUser) {
        const messageObj = {
            id: Date.now(),
            content: message,
            sender: currentUser.username,
            senderRole: currentUser.role,
            timestamp: new Date().toISOString(),
            type: 'admin'
        };

        addMessageToChat(messageObj);
        if (messageInput && messageInput.type !== 'file') {
            try {
                messageInput.value = '';
            } catch (error) {
                console.error('Error clearing message input:', error);
            }
        }
        
        // Simulate AI response
        setTimeout(() => {
            generateAIResponse(message);
        }, 1000);
    }
}

function addMessageToChat(messageObj) {
    const chatMessagesContainer = document.getElementById('chatMessages');
    if (chatMessagesContainer) {
        const messageElement = createMessageElement(messageObj);
        chatMessagesContainer.appendChild(messageElement);
        chatMessagesContainer.scrollTop = chatMessagesContainer.scrollHeight;
    }
    
    chatMessages.push(messageObj);
}

function createMessageElement(messageObj) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${messageObj.type}`;
    
    const time = new Date(messageObj.timestamp).toLocaleTimeString('th-TH', {
        hour: '2-digit',
        minute: '2-digit'
    });

    messageDiv.innerHTML = `
        <div class="message-content">
            <p>${messageObj.content}</p>
            <span class="message-time">${time}</span>
            ${messageObj.type === 'admin' ? `<span class="admin-name">${messageObj.sender}</span>` : ''}
        </div>
    `;

    return messageDiv;
}

function generateAIResponse(userMessage) {
    // Simple AI response simulation
    const responses = [
        'ขอบคุณสำหรับข้อความครับ มีอะไรให้ช่วยเหลือเพิ่มเติมไหมครับ?',
        'เข้าใจแล้วครับ กรุณารอสักครู่ครับ',
        'ยินดีต้อนรับครับ มีคำถามอะไรไหมครับ?',
        'ขอบคุณสำหรับการติดต่อครับ จะติดต่อกลับไปในไม่ช้าครับ'
    ];

    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
    
    const aiMessage = {
        id: Date.now(),
        content: randomResponse,
        sender: 'AI Assistant',
        senderRole: 'ai',
        timestamp: new Date().toISOString(),
        type: 'admin'
    };

    addMessageToChat(aiMessage);
}

function loadInitialMessages() {
    // Load initial chat messages
    const initialMessages = [
        {
            id: 1,
            content: 'สวัสดีครับ ผมสนใจสินค้าของคุณ',
            sender: 'John Doe',
            senderRole: 'customer',
            timestamp: new Date(Date.now() - 300000).toISOString(),
            type: 'customer'
        },
        {
            id: 2,
            content: 'สวัสดีครับ ยินดีต้อนรับครับ มีอะไรให้ช่วยเหลือไหมครับ?',
            sender: 'Admin1.1',
            senderRole: 'admin',
            timestamp: new Date(Date.now() - 240000).toISOString(),
            type: 'admin'
        }
    ];

    initialMessages.forEach(message => {
        addMessageToChat(message);
    });
}

function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase();
    // Implement search functionality
    // Search functionality
}

// AI Modal
function initializeAIModal() {
    const aiModal = document.getElementById('aiModal');
    const closeBtn = document.getElementById('closeAiModal');
    
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            closeModal('aiModal');
        });
    }
}

// Notifications
// Notification System
let notifications = [];

function initializeNotifications() {
    // Load notifications from localStorage
    notifications = safeLocalStorageGet('notifications', []);
    
    // Create sample notifications if empty
    if (notifications.length === 0) {
        createSampleNotifications();
    }
    
    // Update notification badge
    updateNotificationBadge();
    
    // Load notifications in dropdown
    loadNotificationDropdown();
    
    // Simulate new notifications (every 30 seconds, 20% chance)
    setInterval(() => {
        if (Math.random() > 0.8) {
            createNewChatNotification();
        }
    }, 30000);
}

function createSampleNotifications() {
    const sampleNotifications = [
        {
            id: Date.now(),
            type: 'chat',
            title: 'แชทใหม่',
            message: 'สวัสดีครับ ผมสนใจสินค้าของคุณ',
            customer: 'Mr.Somchai',
            channel: 'facebook',
            channelName: 'Facebook Messenger',
            time: new Date(Date.now() - 5 * 60000).toISOString(),
            read: false,
            action: { type: 'navigate', url: 'inbox.html' }
        },
        {
            id: Date.now() + 1,
            type: 'chat',
            title: 'แชทใหม่',
            message: 'ขอสอบถามราคาสินค้าครับ',
            customer: 'Ms.Wichienwit',
            channel: 'line',
            channelName: 'LINE Official',
            time: new Date(Date.now() - 15 * 60000).toISOString(),
            read: false,
            action: { type: 'navigate', url: 'inbox.html' }
        },
        {
            id: Date.now() + 2,
            type: 'chat',
            title: 'แชทใหม่',
            message: 'สินค้ามีในสต็อกไหมครับ',
            customer: 'Jak',
            channel: 'whatsapp',
            channelName: 'WhatsApp',
            time: new Date(Date.now() - 25 * 60000).toISOString(),
            read: false,
            action: { type: 'navigate', url: 'inbox.html' }
        },
        {
            id: Date.now() + 3,
            type: 'chat',
            title: 'แชทใหม่',
            message: 'ต้องการสั่งซื้อสินค้า',
            customer: 'Panawat Treewanich',
            channel: 'website',
            channelName: 'Website Chat',
            time: new Date(Date.now() - 35 * 60000).toISOString(),
            read: false,
            action: { type: 'navigate', url: 'inbox.html' }
        },
        {
            id: Date.now() + 4,
            type: 'admin-note',
            title: 'โน็ตแอดมิน',
            message: 'ลูกค้าต้องการติดต่อเร่งด่วน',
            customer: 'Jak',
            author: 'Admin 1.1',
            time: new Date(Date.now() - 30 * 60000).toISOString(),
            read: false,
            action: { type: 'navigate', url: 'dashboard.html' }
        },
        {
            id: Date.now() + 3,
            type: 'system',
            title: 'ระบบอัพเดท',
            message: 'ระบบได้รับการอัพเดทเป็นเวอร์ชันใหม่',
            time: new Date(Date.now() - 60 * 60000).toISOString(),
            read: false
        }
    ];
    
    notifications = sampleNotifications;
    safeLocalStorageSet('notifications', notifications);
}

function createNewChatNotification() {
    const customers = [
        { name: 'Mr.Somchai', channel: 'facebook', channelName: 'Facebook Messenger' },
        { name: 'Ms.Wichienwit', channel: 'line', channelName: 'LINE Official' },
        { name: 'Jak', channel: 'whatsapp', channelName: 'WhatsApp' },
        { name: 'Panawat Treewanich', channel: 'website', channelName: 'Website Chat' },
        { name: 'Mr.Jenni', channel: 'facebook', channelName: 'Facebook Messenger' },
        { name: 'Mr.Sira', channel: 'line', channelName: 'LINE Official' },
        { name: 'Mr.Surai', channel: 'line', channelName: 'LINE Official' },
        { name: 'Nong', channel: 'facebook', channelName: 'Facebook Messenger' },
        { name: 'Ms.Narin', channel: 'whatsapp', channelName: 'WhatsApp' },
        { name: 'Mr.Pong', channel: 'website', channelName: 'Website Chat' }
    ];
    
    const messages = [
        'สวัสดีครับ ผมสนใจสินค้าของคุณ',
        'ขอสอบถามราคาสินค้าครับ',
        'สินค้ามีในสต็อกไหมครับ',
        'ต้องการสั่งซื้อสินค้า',
        'มีโปรโมชั่นอะไรบ้างไหม',
        'ขอรายละเอียดสินค้าเพิ่มเติม',
        'ราคาเท่าไหร่ครับ',
        'จัดส่งได้ไหมครับ'
    ];
    
    const customerData = customers[Math.floor(Math.random() * customers.length)];
    const message = messages[Math.floor(Math.random() * messages.length)];
    
    const notification = {
        id: Date.now(),
        type: 'chat',
        title: 'แชทใหม่',
        message: message,
        customer: customerData.name,
        channel: customerData.channel,
        channelName: customerData.channelName,
        time: new Date().toISOString(),
        read: false,
        action: { type: 'navigate', url: 'inbox.html' }
    };
    
    notifications.unshift(notification);
    safeLocalStorageSet('notifications', notifications);
    updateNotificationBadge();
    loadNotificationDropdown();
    
    // Show browser notification if permission granted
    if (Notification.permission === 'granted') {
        new Notification('แชทใหม่', {
            body: `${customerData.name} (${customerData.channelName}): ${message}`,
            icon: '/favicon.ico'
        });
    }
}

// Function to create admin note notification
function createAdminNoteNotification(customerName, noteMessage, author) {
    const notification = {
        id: Date.now(),
        type: 'admin-note',
        title: 'โน็ตแอดมิน',
        message: noteMessage,
        customer: customerName,
        author: author || 'Admin',
        time: new Date().toISOString(),
        read: false,
        action: { type: 'navigate', url: 'dashboard.html' }
    };
    
    notifications.unshift(notification);
    safeLocalStorageSet('notifications', notifications);
    updateNotificationBadge();
    loadNotificationDropdown();
    
    // Show browser notification if permission granted
    if (Notification.permission === 'granted') {
        new Notification('โน็ตแอดมิน', {
            body: `${customerName}: ${noteMessage}`,
            icon: '/favicon.ico'
        });
    }
}

function updateNotificationBadge() {
    const badge = document.getElementById('notificationBadge');
    if (!badge) return;
    
    const unreadCount = notifications.filter(n => !n.read).length;
    
    if (unreadCount > 0) {
        badge.textContent = unreadCount > 99 ? '99+' : unreadCount;
        badge.style.display = 'flex';
    } else {
        badge.style.display = 'none';
    }
}

function loadNotificationDropdown() {
    const list = document.getElementById('notificationList');
    if (!list) return;
    
    if (notifications.length === 0) {
        list.innerHTML = `
            <div class="notification-empty">
                <i class="fas fa-bell-slash"></i>
                <p>ไม่มีการแจ้งเตือน</p>
            </div>
        `;
        return;
    }
    
    list.innerHTML = '';
    
    notifications.forEach(notification => {
        const item = document.createElement('div');
        item.className = `notification-item ${notification.read ? '' : 'unread'}`;
        item.onclick = () => handleNotificationClick(notification);
        
        let iconClass, icon, channelBadge = '', customerInfo = '', authorInfo = '';
        
        if (notification.type === 'chat') {
            iconClass = 'chat';
            icon = 'fa-comment';
            
            // Channel badge
            const channelColors = {
                'facebook': '#1877f2',
                'line': '#00c300',
                'whatsapp': '#25d366',
                'website': '#4a90e2'
            };
            const channelColor = channelColors[notification.channel] || '#4a90e2';
            
            channelBadge = `
                <div class="notification-channel-badge" style="background: ${channelColor};">
                    <i class="fab ${notification.channel === 'facebook' ? 'fa-facebook-messenger' : 
                                notification.channel === 'line' ? 'fa-line' : 
                                notification.channel === 'whatsapp' ? 'fa-whatsapp' : 'fa-comment'}"></i>
                    <span>${notification.channelName || notification.channel}</span>
                </div>
            `;
            
            customerInfo = `
                <div class="notification-customer">
                    <i class="fas fa-user"></i>
                    <span>${notification.customer || 'ลูกค้า'}</span>
                </div>
            `;
        } else if (notification.type === 'admin-note') {
            iconClass = 'system';
            icon = 'fa-sticky-note';
            
            customerInfo = `
                <div class="notification-customer">
                    <i class="fas fa-user"></i>
                    <span>${notification.customer || 'ลูกค้า'}</span>
                </div>
            `;
            
            authorInfo = `
                <div class="notification-author">
                    <i class="fas fa-user-shield"></i>
                    <span>${notification.author || 'Admin'}</span>
                </div>
            `;
        } else if (notification.type === 'system') {
            iconClass = 'system';
            icon = 'fa-exclamation-circle';
        } else {
            iconClass = 'info';
            icon = 'fa-info-circle';
        }
        
        const timeAgo = getTimeAgo(new Date(notification.time));
        
        item.innerHTML = `
            <div class="notification-icon-small ${iconClass}">
                <i class="fas ${icon}"></i>
            </div>
            <div class="notification-content">
                <div class="notification-header-info">
                    <div class="notification-title">${notification.title}</div>
                    ${channelBadge}
                </div>
                ${customerInfo}
                ${authorInfo}
                <div class="notification-message">${notification.message}</div>
                <div class="notification-time">${timeAgo}</div>
                ${notification.action ? `
                    <div class="notification-actions">
                        <button class="notification-action-btn primary" onclick="event.stopPropagation(); handleNotificationAction('${notification.id}')">
                            ดู
                        </button>
                    </div>
                ` : ''}
            </div>
            <button class="notification-item-remove" onclick="event.stopPropagation(); removeNotification('${notification.id}')" title="ลบ">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        list.appendChild(item);
    });
}

function getTimeAgo(date) {
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'เมื่อสักครู่';
    if (minutes < 60) return `${minutes} นาทีที่แล้ว`;
    if (hours < 24) return `${hours} ชั่วโมงที่แล้ว`;
    if (days < 7) return `${days} วันที่แล้ว`;
    
    return date.toLocaleDateString('th-TH', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

function toggleNotificationDropdown() {
    const dropdown = document.getElementById('notificationDropdown');
    const icon = document.getElementById('notificationIcon');
    
    if (!dropdown || !icon) return;
    
    if (dropdown.classList.contains('show')) {
        dropdown.classList.remove('show');
        icon.classList.remove('active');
        document.body.style.overflow = ''; // Restore body scroll
    } else {
        dropdown.classList.add('show');
        icon.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent body scroll
        loadNotificationDropdown();
        
        // Close dropdown when clicking outside
        setTimeout(() => {
            const closeOnOutsideClick = (e) => {
                if (!dropdown.contains(e.target) && !icon.contains(e.target)) {
                    dropdown.classList.remove('show');
                    icon.classList.remove('active');
                    document.body.style.overflow = '';
                    document.removeEventListener('click', closeOnOutsideClick);
                }
            };
            document.addEventListener('click', closeOnOutsideClick);
        }, 100);
    }
}

function handleNotificationClick(notification) {
    // Mark as read
    if (!notification.read) {
        notification.read = true;
        const index = notifications.findIndex(n => n.id === notification.id);
        if (index !== -1) {
            notifications[index] = notification;
            safeLocalStorageSet('notifications', notifications);
            updateNotificationBadge();
            loadNotificationDropdown();
        }
    }
    
    // Handle action
    if (notification.action) {
        handleNotificationAction(notification.id);
    }
}

function handleNotificationAction(notificationId) {
    const notification = notifications.find(n => n.id == notificationId);
    if (!notification || !notification.action) return;
    
    if (notification.action.type === 'navigate') {
        window.location.href = notification.action.url;
    }
}

function removeNotification(notificationId) {
    notifications = notifications.filter(n => n.id != notificationId);
    safeLocalStorageSet('notifications', notifications);
    updateNotificationBadge();
    loadNotificationDropdown();
}

function clearAllNotifications() {
    if (notifications.length === 0) return;
    
    showConfirmDialog('คุณต้องการลบการแจ้งเตือนทั้งหมดหรือไม่?', () => {
        notifications = [];
        safeLocalStorageSet('notifications', notifications);
        updateNotificationBadge();
        loadNotificationDropdown();
        showNotification('ลบการแจ้งเตือนทั้งหมดแล้ว', 'success');
    });
}

// Request notification permission
function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                showNotification('เปิดใช้งานการแจ้งเตือนแล้ว', 'success');
            }
        });
    }
}

// Close notification dropdown when clicking outside
document.addEventListener('click', function(e) {
    const dropdown = document.getElementById('notificationDropdown');
    const icon = document.getElementById('notificationIcon');
    
    if (dropdown && icon && 
        !dropdown.contains(e.target) && 
        !icon.contains(e.target)) {
        dropdown.classList.remove('show');
        icon.classList.remove('active');
    }
});

// Template system
function loadTemplates() {
    const templates = [
        {
            id: 1,
            name: 'Welcome Message',
            content: 'สวัสดีครับ ยินดีต้อนรับครับ มีอะไรให้ช่วยเหลือไหมครับ?'
        },
        {
            id: 2,
            name: 'Thank You',
            content: 'ขอบคุณสำหรับการติดต่อครับ จะติดต่อกลับไปในไม่ช้าครับ'
        },
        {
            id: 3,
            name: 'Wait Message',
            content: 'กรุณารอสักครู่ครับ กำลังตรวจสอบข้อมูลให้ครับ'
        }
    ];

    return templates;
}

// User management functions
function loadUsers() {
    const users = safeLocalStorageGet('users', []);
    return users;
}

function addUser(user) {
    const users = loadUsers();
    users.push(user);
    localStorage.setItem('users', JSON.stringify(users));
}

function updateUser(userId, updates) {
    const users = loadUsers();
    const userIndex = users.findIndex(user => user.id === userId);
    if (userIndex !== -1) {
        users[userIndex] = { ...users[userIndex], ...updates };
        localStorage.setItem('users', JSON.stringify(users));
    }
}

function deleteUser(userId) {
    const users = loadUsers();
    const filteredUsers = users.filter(user => user.id !== userId);
    localStorage.setItem('users', JSON.stringify(filteredUsers));
}

// Role-based access control
function hasPermission(userRole, requiredRole) {
    const roleHierarchy = {
        'customer': 1,
        'agent': 2,
        'admin': 3,
        'superadmin': 4
    };

    return roleHierarchy[userRole] >= roleHierarchy[requiredRole];
}

// Company management
function createCompany(companyData) {
    const companies = safeLocalStorageGet('companies', []);
    const company = {
        id: Date.now(),
        ...companyData,
        createdAt: new Date().toISOString()
    };
    companies.push(company);
    localStorage.setItem('companies', JSON.stringify(companies));
    return company;
}

function getCompany(companyId) {
    const companies = safeLocalStorageGet('companies', []);
    return companies.find(company => company.id === companyId);
}

// Store management
function createStore(storeData) {
    const stores = safeLocalStorageGet('stores', []);
    const store = {
        id: Date.now(),
        ...storeData,
        createdAt: new Date().toISOString()
    };
    stores.push(store);
    localStorage.setItem('stores', JSON.stringify(stores));
    return store;
}

// Chat status management
function updateChatStatus(chatId, status) {
    const chats = safeLocalStorageGet('chats', []);
    const chatIndex = chats.findIndex(chat => chat.id === chatId);
    if (chatIndex !== -1) {
        chats[chatIndex].status = status;
        chats[chatIndex].updatedAt = new Date().toISOString();
        localStorage.setItem('chats', JSON.stringify(chats));
    }
}

// AI response templates
function getAIResponseTemplates() {
    return [
        {
            id: 1,
            trigger: 'greeting',
            response: 'สวัสดีครับ ยินดีต้อนรับครับ มีอะไรให้ช่วยเหลือไหมครับ?'
        },
        {
            id: 2,
            trigger: 'product_inquiry',
            response: 'ขอบคุณสำหรับความสนใจครับ กรุณาแจ้งรายละเอียดสินค้าที่สนใจครับ'
        },
        {
            id: 3,
            trigger: 'complaint',
            response: 'ขออภัยในความไม่สะดวกครับ กรุณาแจ้งรายละเอียดปัญหาเพื่อให้เราช่วยแก้ไขครับ'
        }
    ];
}

// Template Modal
function initializeTemplateModal() {
    const templateModal = document.getElementById('templateModal');
    const closeBtn = document.getElementById('closeTemplateModal');
    const templateBtns = document.querySelectorAll('.use-template');
    
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            closeModal('templateModal');
        });
    }

    // Template buttons
    templateBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const templateText = this.closest('.template-item').dataset.template;
            insertTemplate(templateText);
            closeModal('templateModal');
        });
    });
}

function insertTemplate(templateText) {
    const messageInput = document.getElementById('messageInput');
    if (messageInput && messageInput.type !== 'file') {
        try {
            messageInput.value = templateText;
            messageInput.focus();
        } catch (error) {
            console.error('Error setting message input value:', error);
        }
    }
}

// Customer Info Modal
function initializeCustomerInfoModal() {
    const customerModal = document.getElementById('customerInfoModal');
    const closeBtn = document.getElementById('closeCustomerModal');
    const customerInfoBtn = document.querySelector('[title="Customer Info"]');
    
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            closeModal('customerInfoModal');
        });
    }

    if (customerInfoBtn) {
        customerInfoBtn.addEventListener('click', () => {
            openModal('customerInfoModal');
        });
    }

}

// Note Modal
function initializeNoteModal() {
    const noteModal = document.getElementById('noteModal');
    const closeBtn = document.getElementById('closeNoteModal');
    const noteBtn = document.querySelector('[title="Add Note"]');
    const noteForm = document.getElementById('noteForm');
    
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            closeModal('noteModal');
        });
    }

    if (noteBtn) {
        noteBtn.addEventListener('click', () => {
            openModal('noteModal');
        });
    }

    if (noteForm) {
        noteForm.addEventListener('submit', handleNoteSubmit);
    }

}

function handleNoteSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const note = {
        id: Date.now(),
        title: formData.get('noteTitle'),
        content: formData.get('noteContent'),
        priority: formData.get('notePriority'),
        createdAt: new Date().toISOString(),
        customerId: 'current-customer'
    };

    // Save note to localStorage
    const notes = safeLocalStorageGet('notes', []);
    notes.push(note);
    localStorage.setItem('notes', JSON.stringify(notes));

    alert('Note saved successfully!');
    e.target.reset();
    closeModal('noteModal');
}

// File Upload Modal
function initializeFileUploadModal() {
    const fileModal = document.getElementById('fileUploadModal');
    const closeBtn = document.getElementById('closeFileModal');
    const fileBtn = document.querySelector('[title="Attach File"]');
    const fileInput = document.getElementById('fileInput');
    const fileUploadArea = document.getElementById('fileUploadArea');
    
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            closeModal('fileUploadModal');
        });
    }

    if (fileBtn) {
        fileBtn.addEventListener('click', () => {
            openModal('fileUploadModal');
        });
    }

    if (fileUploadArea) {
        fileUploadArea.addEventListener('click', () => {
            fileInput.click();
        });

        // Drag and drop functionality
        fileUploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            fileUploadArea.style.borderColor = '#4a90e2';
        });

        fileUploadArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            fileUploadArea.style.borderColor = '#555';
        });

        fileUploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            fileUploadArea.style.borderColor = '#555';
            const files = e.dataTransfer.files;
            handleFileUpload(files);
        });
    }

    if (fileInput) {
        fileInput.addEventListener('change', (e) => {
            handleFileUpload(e.target.files);
        });
    }

}

function handleFileUpload(files) {
    const fileList = document.getElementById('fileList');
    
    Array.from(files).forEach(file => {
        const fileItem = createFileItem(file);
        fileList.appendChild(fileItem);
    });
}

function createFileItem(file) {
    const fileItem = document.createElement('div');
    fileItem.className = 'file-item';
    
    const fileIcon = getFileIcon(file.type);
    const fileSize = formatFileSize(file.size);
    
    fileItem.innerHTML = `
        <div class="file-info">
            <i class="fas ${fileIcon} file-icon"></i>
            <div>
                <div class="file-name">${file.name}</div>
                <div class="file-size">${fileSize}</div>
            </div>
        </div>
        <button class="remove-file" onclick="removeFile(this)">Remove</button>
    `;
    
    return fileItem;
}

function getFileIcon(fileType) {
    if (fileType.startsWith('image/')) return 'fa-image';
    if (fileType.includes('pdf')) return 'fa-file-pdf';
    if (fileType.includes('word')) return 'fa-file-word';
    if (fileType.includes('excel')) return 'fa-file-excel';
    return 'fa-file';
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function removeFile(button) {
    button.closest('.file-item').remove();
}

// Channel Filters
function initializeChannelFilters() {
    const channelItems = document.querySelectorAll('.channel-item');
    
    channelItems.forEach(item => {
        item.addEventListener('click', function() {
            // Remove active class from all items
            channelItems.forEach(i => i.classList.remove('active'));
            // Add active class to clicked item
            this.classList.add('active');
            
            // Load messages for selected channel
            const channelName = this.querySelector('span').textContent;
            loadChannelMessages(channelName);
        });
    });
}

function loadChannelMessages(channelName) {
    // Mock data for different channels
    const channelMessages = {
        'Facebook Messenger': [
            { content: 'สวัสดีครับ จาก Facebook', sender: 'Customer', type: 'customer' },
            { content: 'ยินดีต้อนรับครับ', sender: 'Admin1.1', type: 'admin' }
        ],
        'WhatsApp': [
            { content: 'Hello from WhatsApp', sender: 'Customer', type: 'customer' },
            { content: 'สวัสดีครับ', sender: 'Admin1.1', type: 'admin' }
        ],
        'LINE': [
            { content: 'LINE มาครับ', sender: 'Customer', type: 'customer' },
            { content: 'ยินดีต้อนรับครับ', sender: 'Admin1.1', type: 'admin' }
        ],
        'Website Chat': [
            { content: 'สวัสดีจากเว็บไซต์', sender: 'Customer', type: 'customer' },
            { content: 'ยินดีต้อนรับครับ', sender: 'Admin1.1', type: 'admin' }
        ]
    };

    const messages = channelMessages[channelName] || [];
    const chatMessagesContainer = document.getElementById('chatMessages');
    
    if (chatMessagesContainer) {
        chatMessagesContainer.innerHTML = '';
        messages.forEach(message => {
            const messageElement = createMessageElement({
                id: Date.now(),
                content: message.content,
                sender: message.sender,
                senderRole: 'admin',
                timestamp: new Date().toISOString(),
                type: message.type
            });
            chatMessagesContainer.appendChild(messageElement);
        });
    }
}

// Status Filters
function initializeStatusFilters() {
    const statusFilters = document.querySelectorAll('.status-filter');
    
    statusFilters.forEach(filter => {
        filter.addEventListener('click', function() {
            // Remove active class from all filters
            statusFilters.forEach(f => f.classList.remove('active'));
            // Add active class to clicked filter
            this.classList.add('active');
            
            // Filter chats by status
            const status = this.querySelector('span').textContent;
            filterChatsByStatus(status);
        });
    });
}

function filterChatsByStatus(status) {
    // Mock filtering - in real app this would filter actual chat data
    // Filter chats by status
    
    // Update chat list based on status
    const statusCounts = {
        'New Chats': 5,
        'Active': 12,
        'Pending': 3,
        'Resolved': 28
    };
    
    // Update counts
    document.querySelectorAll('.count').forEach(count => {
        const statusText = count.closest('.status-filter').querySelector('span').textContent;
        count.textContent = statusCounts[statusText] || 0;
    });
}

// Enhanced AI Modal
function initializeAIModal() {
    const aiModal = document.getElementById('aiModal');
    const closeBtn = document.getElementById('closeAiModal');
    const aiBtn = document.querySelector('[title="AI Assistant"]');
    
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            aiModal.style.display = 'none';
        });
    }

    if (aiBtn) {
        aiBtn.addEventListener('click', () => {
            loadAISuggestions();
            openModal('aiModal');
        });
    }

}

function loadAISuggestions() {
    const suggestionsList = document.getElementById('aiSuggestionsList');
    if (!suggestionsList) return;

    // Mock AI suggestions
    const suggestions = [
        'สวัสดีครับ ยินดีต้อนรับครับ มีอะไรให้ช่วยเหลือไหมครับ?',
        'ขอบคุณสำหรับการติดต่อครับ จะติดต่อกลับไปในไม่ช้าครับ',
        'กรุณารอสักครู่ครับ กำลังตรวจสอบข้อมูลให้ครับ',
        'มีคำถามอะไรเพิ่มเติมไหมครับ?',
        'ขออภัยในความไม่สะดวกครับ'
    ];

    suggestionsList.innerHTML = '';
    suggestions.forEach(suggestion => {
        const suggestionItem = document.createElement('div');
        suggestionItem.className = 'ai-suggestion-item';
        suggestionItem.innerHTML = `
            <p>${suggestion}</p>
            <button class="use-suggestion" onclick="useAISuggestion('${suggestion}')">Use</button>
        `;
        suggestionsList.appendChild(suggestionItem);
    });
}

function useAISuggestion(suggestion) {
    const messageInput = document.getElementById('messageInput');
        if (messageInput && messageInput.type !== 'file') {
            try {
                messageInput.value = suggestion;
                messageInput.focus();
            } catch (error) {
                console.error('Error setting message input value:', error);
            }
        }
    closeModal('aiModal');
}

// Enhanced Search
function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase();
    const messages = document.querySelectorAll('.message');
    
    messages.forEach(message => {
        const content = message.querySelector('p').textContent.toLowerCase();
        if (content.includes(searchTerm)) {
            message.style.display = 'flex';
        } else {
            message.style.display = 'none';
        }
    });
}

// Open modal function
function openModal(modalId) {
    // Close any other open modals first to prevent overlapping
    const openModals = document.querySelectorAll('.modal.show');
    openModals.forEach(m => {
        if (m.id !== modalId) {
            m.classList.remove('show');
        }
    });
    
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('show');
        document.body.classList.add('modal-open'); // Prevent background scroll
        // Prevent scroll on modal content
        const modalContent = modal.querySelector('.modal-content');
        if (modalContent) {
            modalContent.scrollTop = 0;
        }
        // Focus trap - focus on first focusable element
        setTimeout(() => {
            const firstFocusable = modal.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
            if (firstFocusable) {
                firstFocusable.focus();
            }
        }, 100);
    }
}

// Close modal function
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('show');
        // Remove modal-open class only if no other modals are open
        const openModals = document.querySelectorAll('.modal.show');
        if (openModals.length === 0) { // No modals are open
            document.body.classList.remove('modal-open');
        }
    }
}

// Open modal functions
function openTemplateModal() {
    openModal('templateModal');
}

function openAIModal() {
    loadAISuggestions();
    openModal('aiModal');
}

function openFileModal() {
    openModal('fileUploadModal');
}

// Close modal when clicking outside (on backdrop)
document.addEventListener('click', function(e) {
    const modal = e.target.closest('.modal.show');
    if (modal && e.target === modal) {
        // Only close if clicking directly on the modal backdrop, not on modal-content
        closeModal(modal.id);
    }
}, true);

// Close modal with Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        const openModals = document.querySelectorAll('.modal.show');
        openModals.forEach(modal => {
            closeModal(modal.id);
        });
    }
});

// User Dropdown
function initializeUserDropdown() {
    const userProfile = document.getElementById('userProfileDropdown');
    const userInfo = document.getElementById('userInfo') || document.querySelector('.user-info');
    const userInfoWrapper = document.querySelector('.user-info-wrapper');
    const userDropdown = document.getElementById('userDropdown');
    
    // Use userInfoWrapper or userInfo or userProfile as trigger
    const trigger = userInfoWrapper || userInfo || userProfile;
    
    if (trigger && userDropdown) {
        trigger.addEventListener('click', function(e) {
            e.stopPropagation();
            userDropdown.classList.toggle('show');
            if (userProfile) userProfile.classList.toggle('active');
            if (userInfo) userInfo.classList.toggle('active');
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', function(e) {
            const clickedInside = trigger.contains(e.target) || userDropdown.contains(e.target);
            if (!clickedInside) {
                userDropdown.classList.remove('show');
                if (userProfile) userProfile.classList.remove('active');
                if (userInfo) userInfo.classList.remove('active');
            }
        });
    }
}

// Navigation functions
function goToAdmin() {
    if (currentUser && (currentUser.role === 'admin' || currentUser.role === 'superadmin')) {
        window.location.href = "admin.html";
    } else {
        showNotification('คุณไม่มีสิทธิ์เข้าถึง Admin Panel', 'error');
    }
}

function goToProfile() {
    // If on admin page, admin.js will handle this (it overrides this function)
    // For other pages, redirect to admin if user has permission
    if (window.location.pathname.includes('admin.html')) {
        // admin.js will override this function, so just return
        return;
    }
    
    const userData = localStorage.getItem('currentUser');
    if (userData) {
        const user = JSON.parse(userData);
        if (user.role === 'admin' || user.role === 'superadmin') {
            window.location.href = "admin.html";
        } else {
            showNotification('คุณไม่มีสิทธิ์เข้าถึง Profile', 'info');
        }
    } else {
        showNotification('กรุณาเข้าสู่ระบบก่อน', 'error');
    }
}

function goToSettings() {
    // If on admin page, admin.js will handle this (it overrides this function)
    // For other pages, redirect to admin if user has permission
    if (window.location.pathname.includes('admin.html')) {
        // admin.js will override this function, so just return
        return;
    }
    
    const userData = localStorage.getItem('currentUser');
    if (userData) {
        const user = JSON.parse(userData);
        if (user.role === 'admin' || user.role === 'superadmin') {
            window.location.href = "admin.html";
        } else {
            showNotification('คุณไม่มีสิทธิ์เข้าถึง Settings', 'info');
        }
    } else {
        showNotification('กรุณาเข้าสู่ระบบก่อน', 'error');
    }
}

function handleExit() {
    logout();
}

function logout() {
    showConfirmDialog('คุณต้องการออกจากระบบหรือไม่?', () => {
        // Update user offline status
        if (currentUser) {
            const users = safeLocalStorageGet('users', []);
            const userIndex = users.findIndex(u => u.id === currentUser.id);
            if (userIndex !== -1) {
                users[userIndex].isOnline = false;
                users[userIndex].lastLogout = new Date().toISOString();
                safeLocalStorageSet('users', users);
            }
        }
        
        // Clear current user
        currentUser = null;
        localStorage.removeItem('currentUser');
        
        // Show success notification
        showNotification('ออกจากระบบสำเร็จ ขอบคุณที่ใช้งาน', 'success');
        
        // Redirect to sign in page after notification
        setTimeout(() => {
            window.location.href = "index.html";
        }, 1500);
    });
}

// Customer Data Modal
function openCustomerDataModal() {
    const modal = document.getElementById('customerDataModal');
    if (modal) {
        openModal('customerDataModal');
        loadCustomerData();
        initializeCustomerTabs();
    }
}

function loadCustomerData() {
    // Get customer name from chat header
    const customerNameEl = document.getElementById('customerName');
    const currentCustomerName = customerNameEl ? customerNameEl.textContent.trim() : 'ลูกค้า';
    
    // Try to get customer data from localStorage or use mock data
    const customers = safeLocalStorageGet('customers', []);
    let customerData = customers.find(c => c.name === currentCustomerName);
    
    // If not found, use mock data based on customer name
    if (!customerData) {
        // Generate mock data based on customer name
        const mockEmails = {
            'Mr.Jenni': 'jenni@example.com',
            'Mr.Somchai': 'somchai@example.com',
            'Ms.Wichienwit': 'wichienwit@example.com',
            'Jak': 'jak@example.com',
            'Panawat Treewanich': 'panawat@example.com'
        };
        
        const mockPhones = {
            'Mr.Jenni': '+66 81 234 5678',
            'Mr.Somchai': '+66 82 345 6789',
            'Ms.Wichienwit': '+66 83 456 7890',
            'Jak': '+66 84 567 8901',
            'Panawat Treewanich': '+66 85 678 9012'
        };
        
        customerData = {
            name: currentCustomerName,
            email: mockEmails[currentCustomerName] || `${currentCustomerName.toLowerCase().replace(/\s+/g, '.')}@example.com`,
            phone: mockPhones[currentCustomerName] || '+66 12 345 6789',
            tags: ['VIP', 'Premium'],
            conversations: [
                { id: 1, title: 'สอบถามสินค้า', preview: 'สวัสดีครับ ผมสนใจสินค้าของคุณ', date: '2024-01-15', status: 'active' },
                { id: 2, title: 'ปัญหาการสั่งซื้อ', preview: 'มีปัญหาตอนชำระเงินครับ', date: '2024-01-14', status: 'resolved' }
            ],
            notes: [
                { id: 1, content: 'ลูกค้าสนใจสินค้าใหม่', author: 'Admin1.1', date: '2024-01-15' },
                { id: 2, content: 'ติดต่อกลับใน 24 ชม.', author: 'Admin1.1', date: '2024-01-14' }
            ],
            history: [
                { action: 'สร้างบัญชี', date: '2024-01-01', details: 'สมัครสมาชิกผ่านเว็บไซต์' },
                { action: 'สั่งซื้อครั้งแรก', date: '2024-01-05', details: 'สั่งซื้อสินค้า 2,500 บาท' },
                { action: 'ติดต่อสนับสนุน', date: '2024-01-10', details: 'สอบถามการใช้งาน' }
            ]
        };
    }

    // Update customer info in modal (use customerNameModal to avoid conflict with chat header)
    const customerNameModalEl = document.getElementById('customerNameModal');
    if (customerNameModalEl) {
        customerNameModalEl.textContent = customerData.name;
    }
    
    const customerEmailEl = document.getElementById('customerEmail');
    if (customerEmailEl) {
        customerEmailEl.textContent = customerData.email;
    }
    
    const customerPhoneEl = document.getElementById('customerPhone');
    if (customerPhoneEl) {
        customerPhoneEl.textContent = customerData.phone;
    }

    // Update tags
    const tagsContainer = document.getElementById('customerTags');
    tagsContainer.innerHTML = '';
    customerData.tags.forEach(tag => {
        const tagElement = document.createElement('span');
        tagElement.className = 'tag';
        tagElement.textContent = tag;
        tagsContainer.appendChild(tagElement);
    });

    // Load conversations
    loadConversations(customerData.conversations);
    loadCustomerNotes(customerData.notes);
    loadCustomerHistory(customerData.history);
}

function loadConversations(conversations) {
    const container = document.getElementById('conversationList');
    container.innerHTML = '';
    conversations.forEach(conv => {
        const item = document.createElement('div');
        item.className = 'conversation-item';
        item.innerHTML = `
            <h5>${conv.title}</h5>
            <p>${conv.preview}</p>
            <div class="note-meta">${conv.date} - ${conv.status}</div>
        `;
        container.appendChild(item);
    });
}

function loadCustomerNotes(notes) {
    const container = document.getElementById('notesList');
    container.innerHTML = '';
    notes.forEach(note => {
        const item = document.createElement('div');
        item.className = 'note-item';
        item.innerHTML = `
            <h6>${note.author}</h6>
            <p>${note.content}</p>
            <div class="note-meta">${note.date}</div>
        `;
        container.appendChild(item);
    });
}

function loadCustomerHistory(history) {
    const container = document.getElementById('historyContainer');
    container.innerHTML = '';
    history.forEach(item => {
        const historyItem = document.createElement('div');
        historyItem.className = 'note-item';
        historyItem.innerHTML = `
            <h6>${item.action}</h6>
            <p>${item.details}</p>
            <div class="note-meta">${item.date}</div>
        `;
        container.appendChild(historyItem);
    });
}

function initializeCustomerTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const targetTab = this.dataset.tab;
            
            // Remove active class from all tabs
            tabBtns.forEach(b => b.classList.remove('active'));
            tabPanels.forEach(p => p.classList.remove('active'));
            
            // Add active class to clicked tab
            this.classList.add('active');
            document.getElementById(targetTab + '-tab').classList.add('active');
        });
    });
}

function addCustomerNote() {
    const noteInput = document.getElementById('newNote');
    const note = noteInput.value.trim();
    
    if (note) {
        const notes = safeLocalStorageGet('customerNotes', []);
        const newNote = {
            id: Date.now(),
            content: note,
            author: currentUser ? currentUser.username : 'Admin',
            date: new Date().toLocaleDateString('th-TH')
        };
        notes.push(newNote);
        localStorage.setItem('customerNotes', JSON.stringify(notes));
        
        loadCustomerNotes(notes);
        noteInput.value = '';
        showNotification('เพิ่มโน็ตสำเร็จ');
    }
}

// Customer Tags Modal
function openCustomerTagsModal() {
    const modal = document.getElementById('customerTagsModal');
    if (modal) {
        openModal('customerTagsModal');
        loadTags();
        initializeTagForm();
    }
}

function loadTags() {
    const tags = safeLocalStorageGet('customerTags', []);
    const container = document.getElementById('tagsList');
    container.innerHTML = '';
    
    if (tags.length === 0) {
        // Add default tags
        const defaultTags = [
            { id: 1, name: 'VIP', color: '#4a90e2' },
            { id: 2, name: 'Problem', color: '#ff4757' },
            { id: 3, name: 'Premium', color: '#2ed573' },
            { id: 4, name: 'New', color: '#ffa502' }
        ];
        localStorage.setItem('customerTags', JSON.stringify(defaultTags));
        loadTags();
        return;
    }
    
    tags.forEach(tag => {
        const item = document.createElement('div');
        item.className = 'tag-item';
        item.style.borderLeftColor = tag.color;
        item.innerHTML = `
            <div class="tag-color" style="background-color: ${tag.color}"></div>
            <span class="tag-name">${tag.name}</span>
            <div class="tag-actions">
                <button onclick="editTag(${tag.id})" title="แก้ไข">
                    <i class="fas fa-edit"></i>
                </button>
                <button onclick="deleteTag(${tag.id})" class="delete-btn" title="ลบ">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        container.appendChild(item);
    });
}

function initializeTagForm() {
    const nameInput = document.getElementById('newTagName');
    const colorSelect = document.getElementById('newTagColor');
    const colorPicker = document.getElementById('colorPicker');
    
    // Sync color picker with select
    colorSelect.addEventListener('change', function() {
        colorPicker.value = this.value;
    });
    
    // Sync select with color picker
    colorPicker.addEventListener('change', function() {
        colorSelect.value = this.value;
    });
    
    nameInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addNewTag();
        }
    });
}

function addNewTag() {
    const name = document.getElementById('newTagName').value.trim();
    const color = document.getElementById('colorPicker').value;
    
    if (name) {
        const tags = safeLocalStorageGet('customerTags', []);
        const newTag = {
            id: Date.now(),
            name: name,
            color: color
        };
        tags.push(newTag);
        localStorage.setItem('customerTags', JSON.stringify(tags));
        
        loadTags();
        document.getElementById('newTagName').value = '';
        showNotification('เพิ่มแท็กสำเร็จ');
    }
}

function editTag(tagId) {
    const tags = safeLocalStorageGet('customerTags', []);
    const tag = tags.find(t => t.id === tagId);
    if (tag) {
        const newName = prompt('แก้ไขชื่อแท็ก:', tag.name);
        if (newName && newName.trim()) {
            tag.name = newName.trim();
            localStorage.setItem('customerTags', JSON.stringify(tags));
            loadTags();
            showNotification('แก้ไขแท็กสำเร็จ');
        }
    }
}

function deleteTag(tagId) {
    showConfirmDialog('คุณต้องการลบแท็กนี้หรือไม่?', () => {
        const tags = safeLocalStorageGet('customerTags', []);
        const filteredTags = tags.filter(t => t.id !== tagId);
        safeLocalStorageSet('customerTags', filteredTags);
        loadTags();
        showNotification('ลบแท็กสำเร็จ');
    });
}

// Admin Notes Modal
function openAdminNotesModal() {
    const modal = document.getElementById('adminNotesModal');
    if (modal) {
        openModal('adminNotesModal');
        loadAdminNotes();
        initializeAdminNoteForm();
    }
}

let deleteMode = false;
let selectedNotes = [];

function loadAdminNotes() {
    const notes = safeLocalStorageGet('adminNotes', []);
    const container = document.getElementById('adminNotesList');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (notes.length === 0) {
        container.innerHTML = `
            <div class="notes-empty">
                <i class="fas fa-sticky-note"></i>
                <p>ยังไม่มีโน็ต</p>
            </div>
        `;
        return;
    }
    
    notes.forEach(note => {
        const item = document.createElement('div');
        item.className = `admin-note-item ${note.priority}`;
        item.dataset.noteId = note.id;
        
        const isSelected = selectedNotes.includes(note.id);
        
        item.innerHTML = `
            ${deleteMode ? `
                <div class="note-checkbox">
                    <input type="checkbox" class="note-select-checkbox" data-note-id="${note.id}" ${isSelected ? 'checked' : ''} onchange="toggleNoteSelection(${note.id})">
                </div>
            ` : ''}
            <div class="note-content-wrapper">
                <h5>${note.title}${note.customer ? ` - ${note.customer}` : ''}</h5>
                <p>${note.content}</p>
                <div class="note-meta">
                    <span>${note.author} - ${note.date}</span>
                    ${!deleteMode ? `
                        <div class="note-actions">
                            <button onclick="editAdminNote(${note.id})" title="แก้ไข">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button onclick="deleteAdminNote(${note.id})" class="delete-btn" title="ลบ">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    ` : `
                        <button class="note-delete-btn" onclick="deleteAdminNote(${note.id})" title="ลบ">
                            <i class="fas fa-times"></i>
                        </button>
                    `}
                </div>
            </div>
        `;
        
        if (isSelected) {
            item.classList.add('selected');
        }
        
        container.appendChild(item);
    });
    
    updateDeleteButtonState();
}

function toggleDeleteMode() {
    deleteMode = !deleteMode;
    const deleteBtn = document.getElementById('deleteModeBtn');
    
    if (deleteMode) {
        deleteBtn.classList.add('active');
        selectedNotes = [];
        showNotification('เลือกโน็ตที่ต้องการลบ', 'info');
    } else {
        deleteBtn.classList.remove('active', 'has-selection');
        selectedNotes = [];
    }
    
    loadAdminNotes();
}

// Handle delete button click when in delete mode with selections
function handleBulkDelete() {
    if (deleteMode) {
        if (selectedNotes.length > 0) {
            deleteSelectedNotes();
        } else {
            // Toggle delete mode off if no selections
            toggleDeleteMode();
        }
    } else {
        // Enter delete mode
        toggleDeleteMode();
    }
}

function toggleNoteSelection(noteId) {
    const index = selectedNotes.indexOf(noteId);
    if (index > -1) {
        selectedNotes.splice(index, 1);
    } else {
        selectedNotes.push(noteId);
    }
    
    updateNoteSelection(noteId);
    updateDeleteButtonState();
}

function updateNoteSelection(noteId) {
    const item = document.querySelector(`[data-note-id="${noteId}"]`);
    const checkbox = document.querySelector(`.note-select-checkbox[data-note-id="${noteId}"]`);
    
    if (item && checkbox) {
        if (checkbox.checked) {
            item.classList.add('selected');
        } else {
            item.classList.remove('selected');
        }
    }
}

function updateDeleteButtonState() {
    const deleteBtn = document.getElementById('deleteModeBtn');
    if (!deleteBtn) return;
    
    if (selectedNotes.length > 0) {
        deleteBtn.classList.add('has-selection');
        deleteBtn.title = `ลบ ${selectedNotes.length} รายการ`;
    } else {
        deleteBtn.classList.remove('has-selection');
        deleteBtn.title = 'เลือกลบ';
    }
}

function deleteSelectedNotes() {
    if (selectedNotes.length === 0) {
        showNotification('กรุณาเลือกโน็ตที่ต้องการลบ', 'error');
        return;
    }
    
    const count = selectedNotes.length;
    showConfirmDialog(`คุณต้องการลบ ${count} รายการหรือไม่?`, () => {
        const notes = safeLocalStorageGet('adminNotes', []);
        const filteredNotes = notes.filter(n => !selectedNotes.includes(n.id));
        safeLocalStorageSet('adminNotes', filteredNotes);
        
        selectedNotes = [];
        deleteMode = false;
        const deleteBtn = document.getElementById('deleteModeBtn');
        if (deleteBtn) {
            deleteBtn.classList.remove('active', 'has-selection');
        }
        
        loadAdminNotes();
        showNotification(`ลบ ${count} รายการสำเร็จ`, 'success');
    });
}

function toggleAddNoteSection() {
    const addSection = document.getElementById('addNoteSection');
    if (addSection) {
        if (addSection.style.display === 'none') {
            addSection.style.display = 'block';
            addSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else {
            addSection.style.display = 'none';
        }
    }
}

function initializeAdminNoteForm() {
    const form = document.getElementById('adminNoteForm');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const title = document.getElementById('noteTitle').value.trim();
            const content = document.getElementById('noteContent').value.trim();
            const priority = document.getElementById('notePriority').value;
            const customerSelect = document.getElementById('noteCustomer');
            const customerName = customerSelect ? customerSelect.value.trim() : 'ลูกค้า';
            
            if (title && content) {
                const notes = safeLocalStorageGet('adminNotes', []);
                const newNote = {
                    id: Date.now(),
                    title: title,
                    content: content,
                    priority: priority,
                    customer: customerName,
                    author: currentUser ? currentUser.username : 'Admin',
                    date: new Date().toLocaleDateString('th-TH')
                };
                notes.push(newNote);
                safeLocalStorageSet('adminNotes', notes);
                
                loadAdminNotes();
                form.reset();
                showNotification('บันทึกโน็ตสำเร็จ', 'success');
                
                // Create notification for admin note
                createAdminNoteNotification(customerName, content, newNote.author);
            }
        });
    }
}

function editAdminNote(noteId) {
    const notes = safeLocalStorageGet('adminNotes', []);
    const note = notes.find(n => n.id === noteId);
    if (note) {
        const newTitle = prompt('แก้ไขหัวข้อ:', note.title);
        const newContent = prompt('แก้ไขเนื้อหา:', note.content);
        
        if (newTitle && newContent) {
            note.title = newTitle.trim();
            note.content = newContent.trim();
            localStorage.setItem('adminNotes', JSON.stringify(notes));
            loadAdminNotes();
            showNotification('แก้ไขโน็ตสำเร็จ');
        }
    }
}

function deleteAdminNote(noteId) {
    // If in delete mode, clicking delete button should delete selected notes
    if (deleteMode) {
        if (selectedNotes.length > 0 && selectedNotes.includes(noteId)) {
            deleteSelectedNotes();
        } else {
            // Toggle selection when clicking delete button in delete mode
            toggleNoteSelection(noteId);
        }
        return;
    }
    
    // Normal delete mode - single note deletion
    showConfirmDialog('คุณต้องการลบโน็ตนี้หรือไม่?', () => {
        const notes = safeLocalStorageGet('adminNotes', []);
        const filteredNotes = notes.filter(n => n.id !== noteId);
        safeLocalStorageSet('adminNotes', filteredNotes);
        loadAdminNotes();
        showNotification('ลบโน็ตสำเร็จ', 'success');
    });
}


// AI Prompts Modal
function openAiPromptsModal() {
    const modal = document.getElementById('aiPromptsModal');
    if (modal) {
        openModal('aiPromptsModal');
        loadPrompts();
        initializePromptForm();
    }
}

// SLA Management Modal
function openSLAManagementModal() {
    // Create modal if not exists
    let modal = document.getElementById('slaManagementModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.className = 'modal';
        modal.id = 'slaManagementModal';
        modal.innerHTML = `
            <div class="modal-content large">
                <div class="modal-header">
                    <h3><i class="fas fa-clock"></i> SLA Management</h3>
                    <button class="close-btn" onclick="closeModal('slaManagementModal')">&times;</button>
                </div>
                <div class="modal-body">
                    <div id="slaDashboard"></div>
                    <div class="sla-settings-panel">
                        <div class="sla-settings-header">
                            <h3>SLA Rules</h3>
                            <button class="action-btn primary" onclick="addSLARule()">
                                <i class="fas fa-plus"></i> เพิ่ม Rule
                            </button>
                        </div>
                        <div id="slaRulesList"></div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }
    
    openModal('slaManagementModal');
    if (typeof slaManager !== 'undefined' && slaManager) {
        slaManager.loadSLADashboard();
        loadSLARules();
    }
}

function loadSLARules() {
    if (typeof slaManager === 'undefined' || !slaManager) return;
    
    const container = document.getElementById('slaRulesList');
    if (!container) return;
    
    const rules = slaManager.slaRules;
    container.innerHTML = rules.map(rule => `
        <div class="sla-rule-item">
            <div class="sla-rule-header">
                <div class="sla-rule-title">${rule.name}</div>
                <div class="sla-rule-actions">
                    <button class="action-btn secondary" onclick="editSLARule(${rule.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn danger" onclick="deleteSLARule(${rule.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="sla-rule-content">
                <div class="sla-rule-field">
                    <label>Priority</label>
                    <select disabled>
                        <option ${rule.priority === 'high' ? 'selected' : ''}>High</option>
                        <option ${rule.priority === 'medium' ? 'selected' : ''}>Medium</option>
                        <option ${rule.priority === 'low' ? 'selected' : ''}>Low</option>
                    </select>
                </div>
                <div class="sla-rule-field">
                    <label>First Response Time</label>
                    <div class="sla-time-input-group">
                        <input type="number" value="${rule.firstResponseTime}" disabled>
                        <span class="sla-time-unit">นาที</span>
                    </div>
                </div>
                <div class="sla-rule-field">
                    <label>Resolution Time</label>
                    <div class="sla-time-input-group">
                        <input type="number" value="${rule.resolutionTime}" disabled>
                        <span class="sla-time-unit">นาที</span>
                    </div>
                </div>
                <div class="sla-rule-field">
                    <label>Status</label>
                    <select disabled>
                        <option ${rule.enabled ? 'selected' : ''}>Enabled</option>
                        <option ${!rule.enabled ? 'selected' : ''}>Disabled</option>
                    </select>
                </div>
            </div>
        </div>
    `).join('');
}

function addSLARule() {
    const name = prompt('ชื่อ SLA Rule:');
    if (!name) return;
    
    const priority = prompt('Priority (high/medium/low):', 'medium');
    const firstResponse = parseInt(prompt('First Response Time (minutes):', '15'));
    const resolution = parseInt(prompt('Resolution Time (minutes):', '120'));
    
    if (typeof slaManager !== 'undefined' && slaManager) {
        slaManager.addSLARule({
            name,
            priority: priority || 'medium',
            firstResponseTime: firstResponse || 15,
            resolutionTime: resolution || 120,
            enabled: true
        });
        loadSLARules();
        showNotification('เพิ่ม SLA Rule สำเร็จ', 'success');
    }
}

function editSLARule(id) {
    if (typeof slaManager === 'undefined' || !slaManager) return;
    const rule = slaManager.slaRules.find(r => r.id === id);
    if (!rule) return;

    const name = prompt('ชื่อ SLA Rule:', rule.name);
    if (name === null) return;

    const priorityInput = prompt('Priority (high/medium/low):', rule.priority);
    if (priorityInput === null) return;
    const priority = (priorityInput || rule.priority || 'medium').toLowerCase();

    const firstResponseInput = prompt('First Response Time (minutes):', rule.firstResponseTime);
    if (firstResponseInput === null) return;
    const firstResponseTime = parseInt(firstResponseInput, 10);

    const resolutionInput = prompt('Resolution Time (minutes):', rule.resolutionTime);
    if (resolutionInput === null) return;
    const resolutionTime = parseInt(resolutionInput, 10);

    const enabledInput = prompt('สถานะ (enabled/disabled):', rule.enabled ? 'enabled' : 'disabled');
    if (enabledInput === null) return;
    const enabled = (enabledInput || (rule.enabled ? 'enabled' : 'disabled')).toLowerCase() === 'enabled';

    if (!name.trim() || !['high', 'medium', 'low'].includes(priority) ||
        !Number.isFinite(firstResponseTime) || !Number.isFinite(resolutionTime)) {
        showNotification?.('ข้อมูลไม่ถูกต้อง', 'error');
        return;
    }

    slaManager.updateSLARule(id, {
        name: name.trim(),
        priority,
        firstResponseTime: firstResponseTime,
        resolutionTime: resolutionTime,
        enabled
    });
    loadSLARules();
    showNotification?.('อัปเดต SLA Rule สำเร็จ', 'success');
}

function deleteSLARule(id) {
    showConfirmDialog('คุณต้องการลบ SLA Rule นี้หรือไม่?', () => {
        if (typeof slaManager !== 'undefined' && slaManager) {
            slaManager.deleteSLARule(id);
            loadSLARules();
            showNotification('ลบ SLA Rule สำเร็จ', 'success');
        }
    });
}

// Priority Queue Modal
function openPriorityQueueModal() {
    // Create modal if not exists
    let modal = document.getElementById('priorityQueueModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.className = 'modal';
        modal.id = 'priorityQueueModal';
        modal.innerHTML = `
            <div class="modal-content large" style="max-width: 95vw; max-height: 90vh;">
                <div class="modal-header">
                    <h3><i class="fas fa-sort-amount-down"></i> Chat Priority Queue</h3>
                    <button class="close-btn" onclick="closeModal('priorityQueueModal')">&times;</button>
                </div>
                <div class="modal-body" style="overflow-y: auto; max-height: calc(90vh - 100px);">
                    <div id="priorityQueueContainer"></div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }
    
    openModal('priorityQueueModal');
    if (typeof priorityQueueManager !== 'undefined' && priorityQueueManager) {
        priorityQueueManager.renderPriorityQueue();
    }
}

function loadPrompts() {
    const prompts = safeLocalStorageGet('aiPrompts', []);
    const container = document.getElementById('promptsList');
    container.innerHTML = '';
    
    if (prompts.length === 0) {
        // Add default prompts
        const defaultPrompts = [
            {
                id: 1,
                name: 'ทักทายลูกค้า',
                content: 'สวัสดีครับ ยินดีต้อนรับสู่บริการของเรา มีอะไรให้ช่วยเหลือไหมครับ?',
                category: 'greeting',
                author: 'System',
                date: '2024-01-01'
            },
            {
                id: 2,
                name: 'ตอบคำถามสินค้า',
                content: 'ขอบคุณสำหรับความสนใจครับ กรุณาแจ้งรายละเอียดสินค้าที่สนใจ เราจะให้ข้อมูลที่ครบถ้วนที่สุดครับ',
                category: 'sales',
                author: 'System',
                date: '2024-01-01'
            },
            {
                id: 3,
                name: 'รับเรื่องร้องเรียน',
                content: 'ขออภัยในความไม่สะดวกครับ กรุณาแจ้งรายละเอียดปัญหาเพื่อให้เราช่วยแก้ไขให้เร็วที่สุดครับ',
                category: 'complaint',
                author: 'System',
                date: '2024-01-01'
            }
        ];
        localStorage.setItem('aiPrompts', JSON.stringify(defaultPrompts));
        loadPrompts();
        return;
    }
    
    prompts.forEach(prompt => {
        const item = document.createElement('div');
        item.className = 'prompt-item';
        item.innerHTML = `
            <h5>${prompt.name}</h5>
            <p>${prompt.content}</p>
            <div class="prompt-meta">
                <span class="prompt-category">${getCategoryName(prompt.category)}</span>
                <span>${prompt.author} - ${prompt.date}</span>
                <div class="note-actions">
                    <button onclick="editPrompt(${prompt.id})" title="แก้ไข">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="deletePrompt(${prompt.id})" class="delete-btn" title="ลบ">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
        container.appendChild(item);
    });
}

function getCategoryName(category) {
    const categories = {
        'greeting': 'ทักทาย',
        'support': 'สนับสนุน',
        'sales': 'ขาย',
        'complaint': 'ร้องเรียน',
        'general': 'ทั่วไป'
    };
    return categories[category] || 'ทั่วไป';
}

function initializePromptForm() {
    const form = document.getElementById('promptForm');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const name = document.getElementById('promptName').value.trim();
            const content = document.getElementById('promptContent').value.trim();
            const category = document.getElementById('promptCategory').value;
            
            if (name && content) {
                const prompts = safeLocalStorageGet('aiPrompts', []);
                const newPrompt = {
                    id: Date.now(),
                    name: name,
                    content: content,
                    category: category,
                    author: currentUser ? currentUser.username : 'Admin',
                    date: new Date().toLocaleDateString('th-TH')
                };
                prompts.push(newPrompt);
                localStorage.setItem('aiPrompts', JSON.stringify(prompts));
                
                loadPrompts();
                form.reset();
                showNotification('บันทึก Prompt สำเร็จ');
            }
        });
    }
}

function editPrompt(promptId) {
    const prompts = safeLocalStorageGet('aiPrompts', []);
    const prompt = prompts.find(p => p.id === promptId);
    if (prompt) {
        const newName = window.prompt('แก้ไขชื่อ Prompt:', prompt.name);
        const newContent = window.prompt('แก้ไขเนื้อหา Prompt:', prompt.content);
        
        if (newName && newContent) {
            prompt.name = newName.trim();
            prompt.content = newContent.trim();
            localStorage.setItem('aiPrompts', JSON.stringify(prompts));
            loadPrompts();
            showNotification('แก้ไข Prompt สำเร็จ');
        }
    }
}

function deletePrompt(promptId) {
    showConfirmDialog('คุณต้องการลบ Prompt นี้หรือไม่?', () => {
        const prompts = safeLocalStorageGet('aiPrompts', []);
        const filteredPrompts = prompts.filter(p => p.id !== promptId);
        safeLocalStorageSet('aiPrompts', filteredPrompts);
        loadPrompts();
        showNotification('ลบ Prompt สำเร็จ');
    });
}

// Conversation Archive Modal
function openConversationArchiveModal() {
    const modal = document.getElementById('conversationArchiveModal');
    if (modal) {
        openModal('conversationArchiveModal');
        loadArchivedConversations();
    }
}

function loadArchivedConversations() {
    const mockArchivedConversations = [
        { id: 1, customer: 'John Doe', message: 'ขอบคุณสำหรับการช่วยเหลือ', status: 'resolved', date: '2024-01-10', agent: 'Admin1.1' },
        { id: 2, customer: 'Jane Smith', message: 'ปัญหาถูกแก้ไขแล้ว', status: 'closed', date: '2024-01-09', agent: 'Admin1.2' },
        { id: 3, customer: 'Bob Wilson', message: 'สินค้าถึงแล้วครับ', status: 'resolved', date: '2024-01-08', agent: 'Admin1.1' }
    ];
    
    const container = document.getElementById('archivedConversations');
    container.innerHTML = '';
    
    mockArchivedConversations.forEach(conv => {
        const item = document.createElement('div');
        item.className = 'archived-conversation-item';
        item.innerHTML = `
            <h5>${conv.customer}</h5>
            <p>${conv.message}</p>
            <div class="conversation-meta">
                <span>${conv.date} - ${conv.agent}</span>
                <span class="status-badge ${conv.status}">${conv.status}</span>
            </div>
        `;
        container.appendChild(item);
    });
}

function searchArchivedConversations() {
    const dateFromInput = document.getElementById('archiveDateFrom');
    const dateToInput = document.getElementById('archiveDateTo');
    const statusSelect = document.getElementById('archiveStatus');
    
    // Safe null checks
    const dateFrom = dateFromInput ? dateFromInput.value : '';
    const dateTo = dateToInput ? dateToInput.value : '';
    const status = statusSelect ? statusSelect.value : '';
    
    showNotification(`ค้นหาจาก ${dateFrom || 'ทั้งหมด'} ถึง ${dateTo || 'ปัจจุบัน'} สถานะ: ${status || 'ทั้งหมด'}`);
    loadArchivedConversations();
}

// Reports Modal
function openReportsModal() {
    const modal = document.getElementById('reportsModal');
    if (modal) {
        openModal('reportsModal');
        loadReportsData();
    }
}

function loadReportsData() {
    // Mock data for reports
    const reportsData = {
        totalChats: 156,
        newChatsToday: 12,
        resolvedChats: 98,
        avgResponseTime: '3.2',
        responseRate: '94.5',
        tokensUsed: 12450,
        autoResponses: 67
    };
    
    // Update report values
    document.getElementById('totalChats').textContent = reportsData.totalChats;
    document.getElementById('newChatsToday').textContent = reportsData.newChatsToday;
    document.getElementById('resolvedChats').textContent = reportsData.resolvedChats;
    document.getElementById('avgResponseTime').textContent = reportsData.avgResponseTime + ' นาที';
    document.getElementById('responseRate').textContent = reportsData.responseRate + '%';
    document.getElementById('tokensUsed').textContent = reportsData.tokensUsed.toLocaleString();
    document.getElementById('autoResponses').textContent = reportsData.autoResponses;
}

// Notification Settings Modal
function openNotificationSettingsModal() {
    const modal = document.getElementById('notificationSettingsModal');
    if (modal) {
        openModal('notificationSettingsModal');
        loadNotificationSettings();
    }
}

function loadNotificationSettings() {
    const settings = safeLocalStorageGet('notificationSettings', {});
    
    // Load settings or use defaults
    document.getElementById('newChatNotification').checked = settings.newChatNotification !== false;
    document.getElementById('urgentChatNotification').checked = settings.urgentChatNotification !== false;
    document.getElementById('mentionNotification').checked = settings.mentionNotification !== false;
    document.getElementById('systemNotification').checked = settings.systemNotification !== false;
    document.getElementById('updateNotification').checked = settings.updateNotification !== false;
    document.getElementById('soundEnabled').checked = settings.soundEnabled !== false;
    document.getElementById('notificationSound').value = settings.notificationSound || 'default';
}

function saveNotificationSettings() {
    const settings = {
        newChatNotification: document.getElementById('newChatNotification').checked,
        urgentChatNotification: document.getElementById('urgentChatNotification').checked,
        mentionNotification: document.getElementById('mentionNotification').checked,
        systemNotification: document.getElementById('systemNotification').checked,
        updateNotification: document.getElementById('updateNotification').checked,
        soundEnabled: document.getElementById('soundEnabled').checked,
        notificationSound: document.getElementById('notificationSound').value
    };
    
    localStorage.setItem('notificationSettings', JSON.stringify(settings));
    showNotification('บันทึกการตั้งค่าแจ้งเตือนสำเร็จ');
    document.getElementById('notificationSettingsModal').style.display = 'none';
}

// Initialize new modals
// Team Permissions Functions
function openTeamPermissionsModal() {
    const modal = document.getElementById('teamPermissionsModal');
    if (modal) {
        openModal('teamPermissionsModal');
        loadTeams();
        loadUsersForTeam();
    }
}

function closeTeamPermissionsModal() {
    closeModal('teamPermissionsModal');
}

function openAddTeamModal() {
    const modal = document.getElementById('addTeamModal');
    if (modal) {
        openModal('addTeamModal');
        loadUsersForTeam();
    }
}

function closeAddTeamModal() {
    const modal = document.getElementById('addTeamModal');
    if (modal) {
        closeModal('addTeamModal');
        const form = document.getElementById('addTeamForm');
        if (form) {
            form.reset();
            delete form.dataset.editId;
            const modalHeader = document.querySelector('#addTeamModal .modal-header h3');
            if (modalHeader) {
                modalHeader.textContent = 'เพิ่มทีมใหม่';
            }
        }
    }
}

function loadTeams() {
    const teamsList = document.getElementById('teamsList');
    if (!teamsList) return;
    
    const teams = safeLocalStorageGet('teams', []);
    
    if (teams.length === 0) {
        // Sample data for demo
        const sampleTeams = [
            {
                id: 1,
                name: 'ทีมขาย',
                description: 'ทีมดูแลการขายและบริการลูกค้า',
                members: ['Admin1.1', 'Agent1'],
                permissions: ['view-chat', 'reply-chat', 'manage-tags']
            },
            {
                id: 2,
                name: 'ทีมสนับสนุน',
                description: 'ทีมให้คำปรึกษาและแก้ไขปัญหา',
                members: ['Admin1.1'],
                permissions: ['view-chat', 'reply-chat', 'manage-notes']
            }
        ];
        localStorage.setItem('teams', JSON.stringify(sampleTeams));
        teams.push(...sampleTeams);
    }
    
    teamsList.innerHTML = '';
    
    teams.forEach(team => {
        const teamCard = document.createElement('div');
        teamCard.className = 'team-card';
        teamCard.innerHTML = `
            <div class="team-card-header">
                <h4>${team.name}</h4>
                <div class="team-actions">
                    <button class="action-btn edit" onclick="editTeam(${team.id})" title="แก้ไข">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete" onclick="deleteTeam(${team.id})" title="ลบ">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <p class="team-description">${team.description || '-'}</p>
            <div class="team-info">
                <div class="team-members">
                    <strong>สมาชิก:</strong> ${team.members.join(', ')}
                </div>
                <div class="team-permissions">
                    <strong>สิทธิ์:</strong> ${team.permissions.map(p => getPermissionLabel(p)).join(', ')}
                </div>
            </div>
        `;
        teamsList.appendChild(teamCard);
    });
}

function loadUsersForTeam() {
    const teamMembersSelect = document.getElementById('teamMembers');
    if (!teamMembersSelect) return;
    
    const users = safeLocalStorageGet('users', []);
    teamMembersSelect.innerHTML = '';
    
    users.forEach(user => {
        const option = document.createElement('option');
        option.value = user.id;
        option.textContent = user.username;
        teamMembersSelect.appendChild(option);
    });
}

function getPermissionLabel(permission) {
    const labels = {
        'view-chat': 'ดูแชท',
        'reply-chat': 'ตอบแชท',
        'manage-tags': 'จัดการแท็ก',
        'manage-notes': 'จัดการโน็ต',
        'view-reports': 'ดูรายงาน'
    };
    return labels[permission] || permission;
}

function handleAddTeam(e) {
    e.preventDefault();
    
    const form = e.target;
    const editId = form.dataset.editId;
    
    const formData = new FormData(form);
    const teamName = formData.get('teamName');
    const teamDescription = formData.get('teamDescription');
    const selectedMembers = Array.from(document.getElementById('teamMembers').selectedOptions).map(opt => opt.textContent);
    const permissions = Array.from(document.querySelectorAll('input[name="permissions"]:checked')).map(cb => cb.value);
    
    if (!teamName) {
        showNotification('กรุณากรอกชื่อทีม', 'error');
        return;
    }
    
    const teams = safeLocalStorageGet('teams', []);
    
    if (editId) {
        // Update existing team
        const teamIndex = teams.findIndex(t => t.id == editId);
        if (teamIndex !== -1) {
            teams[teamIndex] = {
                ...teams[teamIndex],
                name: teamName,
                description: teamDescription,
                members: selectedMembers,
                permissions: permissions,
                updatedAt: new Date().toISOString()
            };
            showNotification('แก้ไขทีมสำเร็จ');
        }
    } else {
        // Create new team
        const newTeam = {
            id: Date.now(),
            name: teamName,
            description: teamDescription,
            members: selectedMembers,
            permissions: permissions,
            createdAt: new Date().toISOString()
        };
        teams.push(newTeam);
        showNotification('เพิ่มทีมสำเร็จ');
    }
    
    localStorage.setItem('teams', JSON.stringify(teams));
    delete form.dataset.editId;
    closeAddTeamModal();
    loadTeams();
}

function editTeam(teamId) {
    const teams = safeLocalStorageGet('teams', []);
    const team = teams.find(t => t.id === teamId);
    
    if (!team) return;
    
    // Fill form with team data
    document.getElementById('teamName').value = team.name;
    document.getElementById('teamDescription').value = team.description || '';
    
    // Select members
    const teamMembersSelect = document.getElementById('teamMembers');
    loadUsersForTeam();
        setTimeout(() => {
        const users = safeLocalStorageGet('users', []);
        team.members.forEach(memberName => {
            const user = users.find(u => u.username === memberName);
            if (user) {
                const option = teamMembersSelect.querySelector(`option[value="${user.id}"]`);
                if (option) option.selected = true;
            }
        });
    }, 100);
    
    // Check permissions
    document.querySelectorAll('input[name="permissions"]').forEach(cb => {
        cb.checked = team.permissions.includes(cb.value);
    });
    
    // Change form to edit mode
    const form = document.getElementById('addTeamForm');
    const modalHeader = document.querySelector('#addTeamModal .modal-header h3');
    form.dataset.editId = teamId;
    if (modalHeader) {
        modalHeader.textContent = 'แก้ไขทีม';
    }
    
    openAddTeamModal();
}

function deleteTeam(teamId) {
    showConfirmDialog('คุณต้องการลบทีมนี้หรือไม่?', () => {
        const teams = safeLocalStorageGet('teams', []);
        const filtered = teams.filter(t => t.id !== teamId);
        safeLocalStorageSet('teams', filtered);
        showNotification('ลบทีมสำเร็จ');
        loadTeams();
    });
}

function initializeNewModals() {
    // Customer Data Modal
    const customerDataModal = document.getElementById('customerDataModal');
    const closeCustomerDataBtn = document.getElementById('closeCustomerDataModal');
    
    if (closeCustomerDataBtn) {
        closeCustomerDataBtn.addEventListener('click', () => {
            closeModal('customerDataModal');
        });
    }
    
    // Customer Tags Modal
    const customerTagsModal = document.getElementById('customerTagsModal');
    const closeCustomerTagsBtn = document.getElementById('closeCustomerTagsModal');
    
    if (closeCustomerTagsBtn) {
        closeCustomerTagsBtn.addEventListener('click', () => {
            closeModal('customerTagsModal');
        });
    }
    
    // Admin Notes Modal
    const adminNotesModal = document.getElementById('adminNotesModal');
    const closeAdminNotesBtn = document.getElementById('closeAdminNotesModal');
    
    if (closeAdminNotesBtn) {
        closeAdminNotesBtn.addEventListener('click', () => {
            closeModal('adminNotesModal');
        });
    }
    
    // Chat Status Modal
    const chatStatusModal = document.getElementById('chatStatusModal');
    const closeChatStatusBtn = document.getElementById('closeChatStatusModal');
    
    if (closeChatStatusBtn) {
        closeChatStatusBtn.addEventListener('click', () => {
            closeModal('chatStatusModal');
        });
    }
    
    // AI Prompts Modal
    const aiPromptsModal = document.getElementById('aiPromptsModal');
    const closeAiPromptsBtn = document.getElementById('closeAiPromptsModal');
    
    if (closeAiPromptsBtn) {
        closeAiPromptsBtn.addEventListener('click', () => {
            closeModal('aiPromptsModal');
        });
    }
    
    // Conversation Archive Modal
    const conversationArchiveModal = document.getElementById('conversationArchiveModal');
    const closeConversationArchiveBtn = document.getElementById('closeConversationArchiveModal');
    
    if (closeConversationArchiveBtn) {
        closeConversationArchiveBtn.addEventListener('click', () => {
            closeModal('conversationArchiveModal');
        });
    }
    
    // Reports Modal
    const reportsModal = document.getElementById('reportsModal');
    const closeReportsBtn = document.getElementById('closeReportsModal');
    
    if (closeReportsBtn) {
        closeReportsBtn.addEventListener('click', () => {
            closeModal('reportsModal');
        });
    }
    
    // Notification Settings Modal
    const notificationSettingsModal = document.getElementById('notificationSettingsModal');
    const closeNotificationSettingsBtn = document.getElementById('closeNotificationSettingsModal');
    
    if (closeNotificationSettingsBtn) {
        closeNotificationSettingsBtn.addEventListener('click', () => {
            closeModal('notificationSettingsModal');
        });
    }
    
    // Team Permissions Modal
    const teamPermissionsModal = document.getElementById('teamPermissionsModal');
    const closeTeamPermissionsBtn = document.getElementById('closeTeamPermissionsModal');
    
    if (closeTeamPermissionsBtn) {
        closeTeamPermissionsBtn.addEventListener('click', () => {
            closeModal('teamPermissionsModal');
        });
    }
    
    // Add Team Form
    const addTeamForm = document.getElementById('addTeamForm');
    if (addTeamForm) {
        addTeamForm.addEventListener('submit', handleAddTeam);
    }
    
    // Close modals when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
}

// Data User Page Functions
function openAddUserModal() {
    const modal = document.getElementById('addUserModal');
    if (modal) {
        modal.style.display = 'block';
    }
}

function closeAddUserModal() {
    const modal = document.getElementById('addUserModal');
    if (modal) {
        modal.style.display = 'none';
        document.getElementById('addUserForm').reset();
    }
}

function editUser(userId) {
    showNotification(`แก้ไขผู้ใช้ ID: ${userId}`, 'info');
}

function deleteUser(userId) {
    showConfirmDialog('คุณต้องการลบผู้ใช้นี้หรือไม่?', () => {
        showNotification(`ลบผู้ใช้ ID: ${userId} สำเร็จ`);
    });
}

// Initialize Data User Page
function initializeDataUserPage() {
    const addUserForm = document.getElementById('addUserForm');
    if (addUserForm) {
        addUserForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const name = document.getElementById('userName').value;
            const email = document.getElementById('userEmail').value;
            const status = document.getElementById('userStatus').value;
            
            // Add user to table
            addUserToTable(name, email, status);
            closeAddUserModal();
            showNotification('เพิ่มผู้ใช้สำเร็จ');
        });
    }
}

function addUserToTable(name, email, status) {
    const tbody = document.getElementById('userTableBody');
    const row = document.createElement('tr');
    const statusClass = status === 'active' ? 'active' : 'inactive';
    const statusText = status === 'active' ? 'Active' : 'Inactive';
    
    row.innerHTML = `
        <td>${name}</td>
        <td>${email}</td>
        <td><span class="status-badge ${statusClass}">${statusText}</span></td>
        <td>
            <button class="action-btn edit" onclick="editUser(${Date.now()})">
                <i class="fas fa-edit"></i>
            </button>
            <button class="action-btn delete" onclick="deleteUser(${Date.now()})">
                <i class="fas fa-trash"></i>
            </button>
        </td>
    `;
    
    tbody.appendChild(row);
}

// Export functions for use in other modules
window.ChatApp = {
    sendMessage,
    addMessageToChat,
    loadTemplates,
    loadUsers,
    addUser,
    updateUser,
    deleteUser,
    hasPermission,
    createCompany,
    getCompany,
    createStore,
    updateChatStatus,
    getAIResponseTemplates,
    insertTemplate,
    useAISuggestion,
    closeModal,
    openCustomerDataModal,
    openCustomerTagsModal,
    openAdminNotesModal
};
