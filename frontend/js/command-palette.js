// Modern Command Palette (Cmd+K) - เปิดทุกอย่างได้ด้วย command
// ฟีเจอร์ที่เว็บอื่นๆ ไม่ค่อยมี - แบบ VS Code, Linear, Notion

class CommandPalette {
    constructor() {
        this.commands = [];
        this.isOpen = false;
        this.currentInput = '';
        this.selectedIndex = 0;
        this.init();
    }

    init() {
        this.registerCommands();
        this.createPalette();
        this.setupKeyboardListener();
    }

    registerCommands() {
        // Navigation commands
        this.addCommand({
            id: 'goto-inbox',
            label: 'ไปหน้า Inbox',
            icon: 'fas fa-inbox',
            keywords: ['inbox', 'in', 'i'],
            action: () => window.location.href = "inbox.html"
        });

        this.addCommand({
            id: 'goto-dashboard',
            label: 'ไปหน้า Dashboard',
            icon: 'fas fa-home',
            keywords: ['dashboard', 'home', 'd', 'main'],
            action: () => window.location.href = "dashboard.html"
        });

        this.addCommand({
            id: 'goto-admin',
            label: 'ไปหน้า Admin Panel',
            icon: 'fas fa-cog',
            keywords: ['admin', 'panel', 'settings', 'a'],
            action: () => window.location.href = "admin.html"
        });

        this.addCommand({
            id: 'goto-chat',
            label: 'เปิดแชท',
            icon: 'fas fa-comment',
            keywords: ['chat', 'message', 'c'],
            action: () => {
                if (window.location.pathname.includes('inbox.html')) {
                    // If on inbox, open first chat
                    const firstChat = document.querySelector('.chat-item');
                    if (firstChat) firstChat.click();
                } else {
                    window.location.href = "inbox.html";
                }
            }
        });

        // Action commands
        this.addCommand({
            id: 'new-chat',
            label: 'สร้างแชทใหม่',
            icon: 'fas fa-plus-circle',
            keywords: ['new', 'create', 'add'],
            action: () => {
                showNotification('สร้างแชทใหม่', 'info');
                // Implementation for new chat
            }
        });

        this.addCommand({
            id: 'toggle-theme',
            label: 'สลับ Theme',
            icon: 'fas fa-moon',
            keywords: ['theme', 'dark', 'light', 'mode'],
            action: () => {
                if (window.themeManager) {
                    window.themeManager.toggleTheme();
                }
            }
        });

        this.addCommand({
            id: 'open-templates',
            label: 'เปิด Templates',
            icon: 'fas fa-file-alt',
            keywords: ['template', 'templates', 't'],
            action: () => {
                const templateModal = document.getElementById('templateModal');
                if (templateModal) {
                    openModal('templateModal');
                }
            }
        });

        this.addCommand({
            id: 'open-ai-assistant',
            label: 'เปิด AI Assistant',
            icon: 'fas fa-robot',
            keywords: ['ai', 'assistant', 'robot'],
            action: () => {
                const aiModal = document.getElementById('aiModal');
                if (aiModal) {
                    aiModal.style.display = 'flex';
                }
            }
        });

        this.addCommand({
            id: 'search',
            label: 'ค้นหา',
            icon: 'fas fa-search',
            keywords: ['search', 'find', 's'],
            action: () => {
                const searchInput = document.getElementById('searchInput');
                if (searchInput) {
                    searchInput.focus();
                    searchInput.select();
                }
            }
        });

        this.addCommand({
            id: 'open-notifications',
            label: 'เปิดการแจ้งเตือน',
            icon: 'fas fa-bell',
            keywords: ['notification', 'notifications', 'bell', 'n'],
            action: () => {
                if (typeof toggleNotificationDropdown === 'function') {
                    toggleNotificationDropdown();
                }
            }
        });

        this.addCommand({
            id: 'logout',
            label: 'ออกจากระบบ',
            icon: 'fas fa-sign-out-alt',
            keywords: ['logout', 'exit', 'signout'],
            action: () => {
                if (typeof logout === 'function') {
                    logout();
                }
            }
        });
    }

    addCommand(command) {
        this.commands.push(command);
    }

    createPalette() {
        const palette = document.createElement('div');
        palette.id = 'commandPalette';
        palette.className = 'command-palette';
        palette.innerHTML = `
            <div class="command-palette-overlay"></div>
            <div class="command-palette-container">
                <div class="command-palette-header">
                    <i class="fas fa-terminal"></i>
                    <input 
                        type="text" 
                        id="commandPaletteInput" 
                        placeholder="พิมพ์คำสั่งหรือค้นหา..."
                        autocomplete="off"
                    />
                    <kbd>⌘K</kbd>
                </div>
                <div class="command-palette-results" id="commandPaletteResults">
                    <!-- Results will be shown here -->
                </div>
            </div>
        `;
        document.body.appendChild(palette);

        // Setup input listener
        const input = document.getElementById('commandPaletteInput');
        input.addEventListener('input', (e) => this.handleInput(e.target.value));
        input.addEventListener('keydown', (e) => this.handleKeyDown(e));

        // Close on overlay click
        palette.querySelector('.command-palette-overlay').addEventListener('click', () => this.close());
    }

    setupKeyboardListener() {
        document.addEventListener('keydown', (e) => {
            // Cmd+K or Ctrl+K
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                this.toggle();
            }
        });
    }

    toggle() {
        if (this.isOpen) {
            this.close();
        } else {
            this.open();
        }
    }

    open() {
        const palette = document.getElementById('commandPalette');
        if (palette) {
            palette.classList.add('active');
            this.isOpen = true;
            this.currentInput = '';
            this.selectedIndex = 0;
            
            const input = document.getElementById('commandPaletteInput');
            if (input) {
                input.value = '';
                input.focus();
            }
            
            this.filterCommands('');
        }
    }

    close() {
        const palette = document.getElementById('commandPalette');
        if (palette) {
            palette.classList.remove('active');
            this.isOpen = false;
        }
    }

    handleInput(value) {
        this.currentInput = value.toLowerCase();
        this.selectedIndex = 0;
        this.filterCommands(value);
    }

    filterCommands(query) {
        const resultsContainer = document.getElementById('commandPaletteResults');
        if (!resultsContainer) return;

        const queryLower = query.toLowerCase().trim();
        let filtered = this.commands;

        if (queryLower) {
            filtered = this.commands.filter(cmd => {
                const labelMatch = cmd.label.toLowerCase().includes(queryLower);
                const keywordMatch = cmd.keywords.some(k => k.includes(queryLower));
                return labelMatch || keywordMatch;
            });
        }

        // Sort by relevance
        filtered.sort((a, b) => {
            const aScore = this.getRelevanceScore(a, queryLower);
            const bScore = this.getRelevanceScore(b, queryLower);
            return bScore - aScore;
        });

        this.renderResults(filtered.slice(0, 10));
    }

    getRelevanceScore(command, query) {
        let score = 0;
        const labelLower = command.label.toLowerCase();
        const queryLower = query.toLowerCase();

        if (labelLower.startsWith(queryLower)) score += 10;
        if (labelLower.includes(queryLower)) score += 5;
        if (command.keywords.some(k => k === queryLower)) score += 8;
        if (command.keywords.some(k => k.includes(queryLower))) score += 3;

        return score;
    }

    renderResults(commands) {
        const resultsContainer = document.getElementById('commandPaletteResults');
        if (!resultsContainer) return;

        if (commands.length === 0) {
            resultsContainer.innerHTML = `
                <div class="command-palette-empty">
                    <i class="fas fa-search"></i>
                    <p>ไม่พบคำสั่ง</p>
                </div>
            `;
            return;
        }

        resultsContainer.innerHTML = commands.map((cmd, index) => `
            <div class="command-palette-item ${index === this.selectedIndex ? 'selected' : ''}" 
                 data-command-id="${cmd.id}">
                <i class="${cmd.icon}"></i>
                <span>${this.highlightMatch(cmd.label, this.currentInput)}</span>
                ${cmd.shortcut ? `<kbd>${cmd.shortcut}</kbd>` : ''}
            </div>
        `).join('');

        // Add click handlers
        resultsContainer.querySelectorAll('.command-palette-item').forEach((item, index) => {
            item.addEventListener('click', () => {
                const command = commands[index];
                if (command) {
                    this.executeCommand(command);
                }
            });
        });
    }

    highlightMatch(text, query) {
        if (!query) return text;
        const regex = new RegExp(`(${query})`, 'gi');
        return text.replace(regex, '<mark>$1</mark>');
    }

    handleKeyDown(e) {
        const resultsContainer = document.getElementById('commandPaletteResults');
        if (!resultsContainer) return;

        const items = resultsContainer.querySelectorAll('.command-palette-item');
        const maxIndex = items.length - 1;

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                this.selectedIndex = Math.min(this.selectedIndex + 1, maxIndex);
                this.updateSelection(items);
                break;
            case 'ArrowUp':
                e.preventDefault();
                this.selectedIndex = Math.max(this.selectedIndex - 1, 0);
                this.updateSelection(items);
                break;
            case 'Enter':
                e.preventDefault();
                const selectedItem = items[this.selectedIndex];
                if (selectedItem) {
                    const commandId = selectedItem.dataset.commandId;
                    const command = this.commands.find(c => c.id === commandId);
                    if (command) {
                        this.executeCommand(command);
                    }
                }
                break;
            case 'Escape':
                e.preventDefault();
                this.close();
                break;
        }
    }

    updateSelection(items) {
        items.forEach((item, index) => {
            item.classList.toggle('selected', index === this.selectedIndex);
            if (index === this.selectedIndex) {
                item.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            }
        });
    }

    executeCommand(command) {
        this.close();
        if (command.action) {
            command.action();
        }
    }
}

// Initialize command palette
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.commandPalette = new CommandPalette();
    });
} else {
    window.commandPalette = new CommandPalette();
}

