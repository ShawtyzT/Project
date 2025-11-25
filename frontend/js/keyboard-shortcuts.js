// Modern Keyboard Shortcuts System
// รองรับ shortcuts สำหรับการทำงานที่รวดเร็ว

class KeyboardShortcuts {
    constructor() {
        this.shortcuts = new Map();
        this.helpModal = null;
        this.init();
    }

    init() {
        // Register default shortcuts
        this.registerShortcuts();
        
        // Listen for keyboard events
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        // Create help modal
        this.createHelpModal();
    }

    registerShortcuts() {
        // Navigation shortcuts
        this.register('n', 'inbox', () => {
            if (window.location.pathname.includes('inbox.html')) return;
            window.location.href = "inbox.html";
        }, 'เปิดหน้า Inbox');

        this.register('d', 'dashboard', () => {
            if (window.location.pathname.includes('dashboard.html')) return;
            window.location.href = "dashboard.html";
        }, 'เปิดหน้า Dashboard');

        this.register('a', 'admin', () => {
            if (window.location.pathname.includes('admin.html')) return;
            window.location.href = "admin.html";
        }, 'เปิดหน้า Admin Panel');

        // Search shortcut
        this.register('/', 'search', (e) => {
            e.preventDefault();
            const searchInput = document.getElementById('searchInput');
            if (searchInput) {
                searchInput.focus();
                searchInput.select();
            }
        }, 'ค้นหา');

        // Escape to close modals
        this.register('Escape', 'close-modal', () => {
            const modals = document.querySelectorAll('.modal');
            modals.forEach(modal => {
                if (modal.style.display !== 'none' && modal.style.display !== '') {
                    modal.style.display = 'none';
                }
            });
        }, 'ปิด Modal');

        // Theme toggle
        this.register('t', 'theme-toggle', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
            if (window.themeManager) {
                window.themeManager.toggleTheme();
                this.showShortcutFeedback('Theme toggled');
            }
        }, 'สลับ Theme');

        // Help shortcut
        this.register('?', 'help', (e) => {
            e.preventDefault();
            this.toggleHelp();
        }, 'แสดงความช่วยเหลือ');

        // Chat shortcuts (if on chat page)
        this.register('Enter', 'send-message', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                if (e.target.id === 'messageInput' && !e.shiftKey) {
                    e.preventDefault();
                    const sendBtn = document.getElementById('sendBtn');
                    if (sendBtn) sendBtn.click();
                }
            }
        }, 'ส่งข้อความ (ใน Chat)');

        // New chat
        this.register('c', 'new-chat', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
            // Navigate to inbox to create new chat
            if (!window.location.pathname.includes('inbox.html')) {
                window.location.href = "inbox.html";
            }
        }, 'สร้างแชทใหม่');
    }

    register(key, id, handler, description) {
        this.shortcuts.set(id, {
            key,
            handler,
            description,
            id
        });
    }

    handleKeyPress(e) {
        // Don't trigger shortcuts when typing in inputs (except specific cases)
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            // Allow some shortcuts to work in inputs
            if (e.key === 'Escape' || (e.key === '/' && e.target.id !== 'searchInput')) {
                // Continue
            } else {
                return;
            }
        }

        // Check for Ctrl/Cmd combinations first
        const isCtrl = e.ctrlKey || e.metaKey;
        
        // Check for registered shortcuts
        for (const [id, shortcut] of this.shortcuts) {
            if (shortcut.key === e.key || 
                (isCtrl && shortcut.key === `Ctrl+${e.key}`) ||
                (e.shiftKey && shortcut.key === `Shift+${e.key}`)) {
                
                // Check if modifier keys match
                const needsCtrl = shortcut.key.startsWith('Ctrl+');
                const needsShift = shortcut.key.startsWith('Shift+');
                
                if ((needsCtrl && !isCtrl) || (needsShift && !e.shiftKey)) {
                    continue;
                }
                
                shortcut.handler(e);
                this.showShortcutFeedback(shortcut.description);
                break;
            }
        }
    }

    showShortcutFeedback(message) {
        // Remove existing feedback
        const existing = document.querySelector('.shortcut-feedback');
        if (existing) existing.remove();

        // Create feedback element
        const feedback = document.createElement('div');
        feedback.className = 'shortcut-feedback';
        feedback.textContent = message;
        feedback.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            background: var(--accent-primary);
            color: white;
            padding: 0.75rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 10000;
            animation: slideInRight 0.3s ease;
            font-size: 0.9rem;
            font-weight: 500;
        `;

        document.body.appendChild(feedback);

        // Remove after 2 seconds
        setTimeout(() => {
            feedback.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => feedback.remove(), 300);
        }, 2000);
    }

    createHelpModal() {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.id = 'shortcutsHelpModal';
        modal.style.display = 'none';
        
        const shortcutsList = Array.from(this.shortcuts.values())
            .map(s => `
                <div class="shortcut-item">
                    <div class="shortcut-key">
                        ${this.formatKey(s.key)}
                    </div>
                    <div class="shortcut-description">${s.description}</div>
                </div>
            `).join('');

        modal.innerHTML = `
            <div class="modal-content" style="max-width: 600px;">
                <div class="modal-header">
                    <h3>Keyboard Shortcuts</h3>
                    <button class="close-btn" onclick="window.keyboardShortcuts.toggleHelp()">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="shortcuts-list">
                        ${shortcutsList}
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        this.helpModal = modal;
    }

    formatKey(key) {
        if (key.includes('+')) {
            const parts = key.split('+');
            return parts.map(p => `<kbd>${p}</kbd>`).join(' + ');
        }
        return `<kbd>${key === 'Escape' ? 'Esc' : key === 'Enter' ? 'Enter' : key.toUpperCase()}</kbd>`;
    }

    toggleHelp() {
        if (!this.helpModal) return;
        
        if (this.helpModal.style.display === 'none' || !this.helpModal.style.display) {
            this.helpModal.style.display = 'flex';
        } else {
            this.helpModal.style.display = 'none';
        }
    }
}

// Initialize keyboard shortcuts
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.keyboardShortcuts = new KeyboardShortcuts();
    });
} else {
    window.keyboardShortcuts = new KeyboardShortcuts();
}

