// Quick Replies/Snippets System
class QuickRepliesManager {
    constructor() {
        this.replies = this.loadReplies();
        this.isPanelOpen = false;
        this.selectedIndex = -1;
        this.init();
    }

    init() {
        this.createUI();
        this.bindEvents();
        this.loadRepliesList();
    }

    createUI() {
        // Create toggle button
        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'quick-replies-toggle';
        toggleBtn.id = 'quickRepliesToggle';
        toggleBtn.innerHTML = '<i class="fas fa-bolt"></i>';
        toggleBtn.title = 'Quick Replies (/)';
        
        // Create panel
        const panel = document.createElement('div');
        panel.className = 'quick-replies-panel';
        panel.id = 'quickRepliesPanel';
        panel.innerHTML = `
            <div class="quick-replies-header">
                <h3><i class="fas fa-bolt"></i> Quick Replies</h3>
                <button class="close-btn" id="closeQuickReplies">&times;</button>
            </div>
            <div class="quick-replies-search">
                <input type="text" id="quickRepliesSearch" placeholder="ค้นหา Quick Reply...">
            </div>
            <div class="quick-replies-list" id="quickRepliesList"></div>
            <div class="quick-replies-footer">
                <button class="quick-replies-add-btn" id="addQuickReplyBtn">
                    <i class="fas fa-plus"></i> เพิ่ม Quick Reply
                </button>
                <span class="quick-replies-help">กด / เพื่อเปิด</span>
            </div>
        `;

        // Create container
        const container = document.createElement('div');
        container.className = 'quick-replies-container';
        container.appendChild(toggleBtn);
        container.appendChild(panel);

        document.body.appendChild(container);

        // Create modal for adding/editing
        this.createModal();
    }

    createModal() {
        const modal = document.createElement('div');
        modal.className = 'modal quick-reply-modal';
        modal.id = 'quickReplyModal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3 id="quickReplyModalTitle">เพิ่ม Quick Reply</h3>
                    <button class="close-btn" id="closeQuickReplyModal">&times;</button>
                </div>
                <div class="modal-body">
                    <form class="quick-reply-form" id="quickReplyForm">
                        <div class="quick-reply-form-group">
                            <label>ชื่อ</label>
                            <input type="text" id="quickReplyName" placeholder="เช่น: ทักทาย, ขอบคุณ" required>
                        </div>
                        <div class="quick-reply-form-group">
                            <label>ข้อความ</label>
                            <textarea id="quickReplyContent" placeholder="ข้อความที่จะส่ง..." required></textarea>
                        </div>
                        <div class="quick-reply-form-group">
                            <label>Shortcut (ตัวอักษรเดียว)</label>
                            <div class="quick-reply-shortcut-input">
                                <input type="text" id="quickReplyShortcut" maxlength="1" placeholder="เช่น: g" required>
                                <span class="quick-reply-shortcut-preview">กด /<span id="shortcutPreview">g</span></span>
                            </div>
                        </div>
                        <div class="quick-reply-form-group">
                            <label>แท็ก (คั่นด้วยเครื่องหมายจุลภาค)</label>
                            <input type="text" id="quickReplyTags" placeholder="เช่น: ทักทาย, สวัสดี, greeting">
                        </div>
                        <div class="form-actions">
                            <button type="button" class="action-btn secondary" onclick="quickRepliesManager.closeModal()">ยกเลิก</button>
                            <button type="submit" class="action-btn primary">บันทึก</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        // Update shortcut preview
        const shortcutInput = document.getElementById('quickReplyShortcut');
        const shortcutPreview = document.getElementById('shortcutPreview');
        if (shortcutInput && shortcutPreview) {
            shortcutInput.addEventListener('input', (e) => {
                shortcutPreview.textContent = e.target.value || 'g';
            });
        }
    }

    bindEvents() {
        // Toggle panel
        const toggleBtn = document.getElementById('quickRepliesToggle');
        const panel = document.getElementById('quickRepliesPanel');
        const closeBtn = document.getElementById('closeQuickReplies');
        const addBtn = document.getElementById('addQuickReplyBtn');
        const modal = document.getElementById('quickReplyModal');
        const closeModalBtn = document.getElementById('closeQuickReplyModal');
        const form = document.getElementById('quickReplyForm');
        const searchInput = document.getElementById('quickRepliesSearch');

        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => this.togglePanel());
        }

        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closePanel());
        }

        if (addBtn) {
            addBtn.addEventListener('click', () => this.openModal());
        }

        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', () => this.closeModal());
        }

        if (form) {
            form.addEventListener('submit', (e) => this.handleSubmit(e));
        }

        if (searchInput) {
            searchInput.addEventListener('input', (e) => this.filterReplies(e.target.value));
        }

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Open panel with /
            if (e.key === '/' && !this.isInputFocused(e.target)) {
                e.preventDefault();
                this.togglePanel();
            }

            // Use quick reply with / + shortcut
            if (e.key.startsWith('/') && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
                const shortcut = e.key.slice(1);
                if (shortcut) {
                    this.useQuickReplyByShortcut(shortcut);
                }
            }
        });

        // Close panel when clicking outside
        document.addEventListener('click', (e) => {
            if (this.isPanelOpen && panel && !panel.contains(e.target) && !toggleBtn.contains(e.target)) {
                this.closePanel();
            }
        });
    }

    isInputFocused(element) {
        return element.tagName === 'INPUT' || 
               element.tagName === 'TEXTAREA' || 
               element.isContentEditable;
    }

    togglePanel() {
        this.isPanelOpen = !this.isPanelOpen;
        const panel = document.getElementById('quickRepliesPanel');
        const toggleBtn = document.getElementById('quickRepliesToggle');
        
        if (panel) {
            panel.classList.toggle('active', this.isPanelOpen);
        }
        
        if (toggleBtn) {
            toggleBtn.classList.toggle('active', this.isPanelOpen);
        }

        if (this.isPanelOpen) {
            const searchInput = document.getElementById('quickRepliesSearch');
            if (searchInput) {
                setTimeout(() => searchInput.focus(), 100);
            }
        }
    }

    closePanel() {
        this.isPanelOpen = false;
        const panel = document.getElementById('quickRepliesPanel');
        const toggleBtn = document.getElementById('quickRepliesToggle');
        
        if (panel) {
            panel.classList.remove('active');
        }
        
        if (toggleBtn) {
            toggleBtn.classList.remove('active');
        }
    }

    loadReplies() {
        const saved = localStorage.getItem('quickReplies');
        if (saved) {
            return JSON.parse(saved);
        }
        // Default replies
        return [
            {
                id: 1,
                name: 'ทักทาย',
                content: 'สวัสดีครับ ยินดีต้อนรับครับ มีอะไรให้ช่วยเหลือไหมครับ?',
                shortcut: 'g',
                tags: ['ทักทาย', 'สวัสดี', 'greeting']
            },
            {
                id: 2,
                name: 'ขอบคุณ',
                content: 'ขอบคุณมากครับ มีอะไรให้ช่วยเหลือเพิ่มเติมไหมครับ?',
                shortcut: 't',
                tags: ['ขอบคุณ', 'thank you']
            },
            {
                id: 3,
                name: 'รอสักครู่',
                content: 'กรุณารอสักครู่ครับ กำลังตรวจสอบข้อมูลให้ครับ',
                shortcut: 'w',
                tags: ['รอ', 'wait', 'กำลังตรวจสอบ']
            },
            {
                id: 4,
                name: 'ขออภัย',
                content: 'ขออภัยในความไม่สะดวกครับ เราจะแก้ไขให้ทันทีครับ',
                shortcut: 's',
                tags: ['ขออภัย', 'sorry', 'apology']
            }
        ];
    }

    saveReplies() {
        localStorage.setItem('quickReplies', JSON.stringify(this.replies));
    }

    loadRepliesList(filter = '') {
        const list = document.getElementById('quickRepliesList');
        if (!list) return;

        let filtered = this.replies;
        if (filter) {
            const lowerFilter = filter.toLowerCase();
            filtered = this.replies.filter(reply => 
                reply.name.toLowerCase().includes(lowerFilter) ||
                reply.content.toLowerCase().includes(lowerFilter) ||
                reply.tags.some(tag => tag.toLowerCase().includes(lowerFilter))
            );
        }

        if (filtered.length === 0) {
            list.innerHTML = `
                <div style="text-align: center; padding: 2rem; color: var(--text-muted, rgba(255, 255, 255, 0.6));">
                    <i class="fas fa-inbox" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.3;"></i>
                    <p>ไม่พบ Quick Reply</p>
                </div>
            `;
            return;
        }

        list.innerHTML = filtered.map((reply, index) => `
            <div class="quick-reply-item" data-id="${reply.id}" data-index="${index}">
                <span class="quick-reply-shortcut">/${reply.shortcut}</span>
                <div class="quick-reply-title">${reply.name}</div>
                <div class="quick-reply-content">${reply.content}</div>
                <div class="quick-reply-tags">
                    ${reply.tags.map(tag => `<span class="quick-reply-tag">${tag}</span>`).join('')}
                </div>
            </div>
        `).join('');

        // Add click handlers
        list.querySelectorAll('.quick-reply-item').forEach(item => {
            item.addEventListener('click', () => {
                const id = parseInt(item.dataset.id);
                this.useQuickReply(id);
            });
        });
    }

    filterReplies(query) {
        this.loadRepliesList(query);
    }

    useQuickReply(id) {
        const reply = this.replies.find(r => r.id === id);
        if (!reply) return;

        // Insert into chat input if available (exclude file inputs)
        const chatInput = document.querySelector('#messageInput') || 
                         document.querySelector('.chat-input input[type="text"]') || 
                         document.querySelector('.chat-input textarea') ||
                         document.querySelector('textarea[placeholder*="พิมพ์ข้อความ"]');
        
        if (chatInput && chatInput.type !== 'file') {
            try {
                chatInput.value = reply.content;
                chatInput.focus();
                
                // Trigger input event
                const event = new Event('input', { bubbles: true });
                chatInput.dispatchEvent(event);
            } catch (error) {
                console.error('Error setting chat input value:', error);
            }
        }

        // Show notification
        if (window.showNotification) {
            showNotification(`ใช้ Quick Reply: ${reply.name}`, 'success');
        }

        this.closePanel();
    }

    useQuickReplyByShortcut(shortcut) {
        const reply = this.replies.find(r => r.shortcut.toLowerCase() === shortcut.toLowerCase());
        if (reply) {
            this.useQuickReply(reply.id);
        }
    }

    openModal(replyId = null) {
        const modal = document.getElementById('quickReplyModal');
        const title = document.getElementById('quickReplyModalTitle');
        const form = document.getElementById('quickReplyForm');
        
        if (!modal || !form) return;

        if (replyId) {
            // Edit mode
            const reply = this.replies.find(r => r.id === replyId);
            if (reply) {
                document.getElementById('quickReplyName').value = reply.name;
                document.getElementById('quickReplyContent').value = reply.content;
                document.getElementById('quickReplyShortcut').value = reply.shortcut;
                document.getElementById('quickReplyTags').value = reply.tags.join(', ');
                title.textContent = 'แก้ไข Quick Reply';
                form.dataset.editId = replyId;
            }
        } else {
            // Add mode
            form.reset();
            title.textContent = 'เพิ่ม Quick Reply';
            delete form.dataset.editId;
        }

        modal.classList.add('active');
    }

    closeModal() {
        const modal = document.getElementById('quickReplyModal');
        if (modal) {
            modal.classList.remove('active');
        }
    }

    handleSubmit(e) {
        e.preventDefault();
        const form = e.target;
        const name = document.getElementById('quickReplyName').value;
        const content = document.getElementById('quickReplyContent').value;
        const shortcut = document.getElementById('quickReplyShortcut').value.toLowerCase();
        const tags = document.getElementById('quickReplyTags').value
            .split(',')
            .map(t => t.trim())
            .filter(t => t);

        // Check if shortcut is already used
        const editId = form.dataset.editId;
        const existingReply = this.replies.find(r => r.shortcut === shortcut && r.id !== parseInt(editId));
        if (existingReply) {
            alert('Shortcut นี้ถูกใช้แล้ว กรุณาเลือกตัวอักษรอื่น');
            return;
        }

        if (editId) {
            // Update existing
            const index = this.replies.findIndex(r => r.id === parseInt(editId));
            if (index !== -1) {
                this.replies[index] = {
                    ...this.replies[index],
                    name,
                    content,
                    shortcut,
                    tags
                };
            }
        } else {
            // Add new
            const newId = Math.max(...this.replies.map(r => r.id), 0) + 1;
            this.replies.push({
                id: newId,
                name,
                content,
                shortcut,
                tags
            });
        }

        this.saveReplies();
        this.loadRepliesList();
        this.closeModal();

        if (window.showNotification) {
            showNotification(editId ? 'แก้ไข Quick Reply สำเร็จ' : 'เพิ่ม Quick Reply สำเร็จ', 'success');
        }
    }

    // Integrate with chat input
    integrateWithChatInput(inputElement) {
        if (!inputElement || inputElement.type === 'file') return;

        inputElement.addEventListener('keydown', (e) => {
            if (e.key === '/' && inputElement.value === '') {
                e.preventDefault();
                this.togglePanel();
            }
        });

        // Show suggestions when typing /
        inputElement.addEventListener('input', (e) => {
            const value = e.target.value;
            if (value === '/') {
                this.showSuggestions(inputElement);
            } else if (value.startsWith('/')) {
                const shortcut = value.slice(1);
                const matching = this.replies.filter(r => 
                    r.shortcut.toLowerCase().startsWith(shortcut.toLowerCase())
                );
                if (matching.length > 0) {
                    this.showSuggestions(inputElement, matching);
                } else {
                    this.hideSuggestions();
                }
            } else {
                this.hideSuggestions();
            }
        });
    }

    showSuggestions(inputElement, replies = null) {
        let suggestions = replies || this.replies;
        const wrapper = inputElement.closest('.chat-input-wrapper') || inputElement.parentElement;
        
        let suggestionsDiv = wrapper.querySelector('.quick-reply-suggestions');
        if (!suggestionsDiv) {
            suggestionsDiv = document.createElement('div');
            suggestionsDiv.className = 'quick-reply-suggestions';
            wrapper.appendChild(suggestionsDiv);
        }

        suggestionsDiv.innerHTML = suggestions.slice(0, 5).map(reply => `
            <div class="quick-reply-suggestion" data-id="${reply.id}">
                <span class="quick-reply-suggestion-shortcut">/${reply.shortcut}</span>
                <span>${reply.name}</span>
            </div>
        `).join('');

        suggestionsDiv.classList.add('active');

        // Add click handlers
        suggestionsDiv.querySelectorAll('.quick-reply-suggestion').forEach(item => {
            item.addEventListener('click', () => {
                const id = parseInt(item.dataset.id);
                const reply = this.replies.find(r => r.id === id);
                if (reply && inputElement.type !== 'file') {
                    try {
                        inputElement.value = reply.content;
                        this.hideSuggestions();
                        inputElement.focus();
                    } catch (error) {
                        console.error('Error setting input value:', error);
                    }
                }
            });
        });
    }

    hideSuggestions() {
        document.querySelectorAll('.quick-reply-suggestions').forEach(el => {
            el.classList.remove('active');
        });
    }
}

// Initialize
let quickRepliesManager;
document.addEventListener('DOMContentLoaded', () => {
    quickRepliesManager = new QuickRepliesManager();
    
    // Integrate with chat input if available (exclude file inputs)
    const chatInput = document.querySelector('#messageInput') || 
                     document.querySelector('.chat-input input[type="text"]') || 
                     document.querySelector('.chat-input textarea') ||
                     document.querySelector('textarea[placeholder*="พิมพ์ข้อความ"]');
    if (chatInput && chatInput.type !== 'file') {
        quickRepliesManager.integrateWithChatInput(chatInput);
    }
});

