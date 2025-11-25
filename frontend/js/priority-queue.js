// Chat Priority Queue System
class PriorityQueueManager {
    constructor() {
        this.chats = this.loadChats();
        this.priorities = ['urgent', 'high', 'medium', 'low'];
        this.settings = this.loadSettings();
        this.settingsModal = null;
        this.init();
    }

    init() {
        this.renderPriorityQueue();
        this.setupDragAndDrop();
    }

    loadChats() {
        const saved = localStorage.getItem('priorityQueueChats');
        if (saved) {
            return JSON.parse(saved);
        }
        // Default chats with priorities
        return [
            {
                id: 1,
                name: 'Mr.Jenni',
                channel: 'facebook',
                content: 'ต้องการความช่วยเหลือด่วนมาก',
                priority: 'urgent',
                time: '2 นาทีที่แล้ว',
                status: 'new'
            },
            {
                id: 2,
                name: 'Jak',
                channel: 'line',
                content: 'มีคำถามเกี่ยวกับสินค้า',
                priority: 'high',
                time: '5 นาทีที่แล้ว',
                status: 'active'
            },
            {
                id: 3,
                name: 'Panawat Treewanich',
                channel: 'facebook',
                content: 'ต้องการข้อมูลเพิ่มเติม',
                priority: 'medium',
                time: '10 นาทีที่แล้ว',
                status: 'new'
            },
            {
                id: 4,
                name: 'Mr.Sira',
                channel: 'line',
                content: 'ขอบคุณสำหรับการตอบกลับ',
                priority: 'low',
                time: '15 นาทีที่แล้ว',
                status: 'active'
            }
        ];
    }

    saveChats() {
        localStorage.setItem('priorityQueueChats', JSON.stringify(this.chats));
    }

    renderPriorityQueue() {
        const container = document.getElementById('priorityQueueContainer');
        if (!container) return;

        const stats = this.calculateStats();

        container.innerHTML = `
            <div class="priority-queue-header">
                <h2>
                    <i class="fas fa-sort-amount-down"></i>
                    Chat Priority Queue
                </h2>
                <button class="priority-settings-btn" onclick="priorityQueueManager.openSettings()">
                    <i class="fas fa-cog"></i> ตั้งค่า
                </button>
            </div>
            
            <div class="priority-queue-stats">
                <div class="priority-stat-card">
                    <div class="priority-stat-header">
                        <span class="priority-stat-title">ด่วนมาก</span>
                        <div class="priority-stat-icon urgent">
                            <i class="fas fa-exclamation-circle"></i>
                        </div>
                    </div>
                    <div class="priority-stat-value">${stats.urgent}</div>
                </div>
                <div class="priority-stat-card">
                    <div class="priority-stat-header">
                        <span class="priority-stat-title">สูง</span>
                        <div class="priority-stat-icon high">
                            <i class="fas fa-arrow-up"></i>
                        </div>
                    </div>
                    <div class="priority-stat-value">${stats.high}</div>
                </div>
                <div class="priority-stat-card">
                    <div class="priority-stat-header">
                        <span class="priority-stat-title">ปานกลาง</span>
                        <div class="priority-stat-icon medium">
                            <i class="fas fa-minus"></i>
                        </div>
                    </div>
                    <div class="priority-stat-value">${stats.medium}</div>
                </div>
                <div class="priority-stat-card">
                    <div class="priority-stat-header">
                        <span class="priority-stat-title">ต่ำ</span>
                        <div class="priority-stat-icon low">
                            <i class="fas fa-arrow-down"></i>
                        </div>
                    </div>
                    <div class="priority-stat-value">${stats.low}</div>
                </div>
            </div>
            
            <div class="priority-queue-grid" id="priorityQueueGrid">
                ${this.priorities.map(priority => this.renderPriorityColumn(priority)).join('')}
            </div>
        `;

        this.setupDragAndDrop();
    }

    renderPriorityColumn(priority) {
        const chats = this.chats.filter(chat => chat.priority === priority);
        const priorityNames = {
            urgent: 'ด่วนมาก',
            high: 'สูง',
            medium: 'ปานกลาง',
            low: 'ต่ำ'
        };

        const channelIcons = {
            facebook: 'fab fa-facebook-messenger',
            line: 'fab fa-line',
            whatsapp: 'fab fa-whatsapp',
            website: 'fas fa-globe'
        };

        return `
            <div class="priority-column ${priority}" data-priority="${priority}">
                <div class="priority-column-header">
                    <div class="priority-column-title">
                        <i class="fas fa-${priority === 'urgent' ? 'exclamation-circle' : priority === 'high' ? 'arrow-up' : priority === 'medium' ? 'minus' : 'arrow-down'}"></i>
                        ${priorityNames[priority]}
                    </div>
                    <span class="priority-column-badge">${chats.length}</span>
                </div>
                <div class="priority-chat-list" data-priority="${priority}">
                    ${chats.length === 0 ? `
                        <div class="priority-empty-state">
                            <i class="fas fa-inbox"></i>
                            <p>ไม่มีแชทในคิวนี้</p>
                        </div>
                    ` : chats.map(chat => `
                        <div class="priority-chat-item" data-chat-id="${chat.id}" draggable="true">
                            <div class="priority-chat-header">
                                <div>
                                    <div class="priority-chat-name">${chat.name}</div>
                                    <div class="priority-chat-channel">
                                        <i class="${channelIcons[chat.channel] || 'fas fa-comment'}"></i>
                                        ${chat.channel}
                                    </div>
                                </div>
                                <span class="priority-chat-priority-badge ${chat.priority}">${priorityNames[chat.priority]}</span>
                            </div>
                            <div class="priority-chat-content">${chat.content}</div>
                            <div class="priority-chat-footer">
                                <span class="priority-chat-time">${chat.time}</span>
                                <div class="priority-chat-actions">
                                    <button class="priority-chat-action" onclick="priorityQueueManager.viewChat(${chat.id})" title="ดูแชท">
                                        <i class="fas fa-eye"></i>
                                    </button>
                                    <button class="priority-chat-action" onclick="priorityQueueManager.changePriority(${chat.id})" title="เปลี่ยนความสำคัญ">
                                        <i class="fas fa-edit"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    calculateStats() {
        return {
            urgent: this.chats.filter(c => c.priority === 'urgent').length,
            high: this.chats.filter(c => c.priority === 'high').length,
            medium: this.chats.filter(c => c.priority === 'medium').length,
            low: this.chats.filter(c => c.priority === 'low').length
        };
    }

    setupDragAndDrop() {
        const chatItems = document.querySelectorAll('.priority-chat-item');
        const columns = document.querySelectorAll('.priority-column');

        chatItems.forEach(item => {
            item.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', item.dataset.chatId);
                item.classList.add('dragging');
            });

            item.addEventListener('dragend', (e) => {
                item.classList.remove('dragging');
            });
        });

        columns.forEach(column => {
            column.addEventListener('dragover', (e) => {
                e.preventDefault();
                column.classList.add('drag-over');
            });

            column.addEventListener('dragleave', (e) => {
                column.classList.remove('drag-over');
            });

            column.addEventListener('drop', (e) => {
                e.preventDefault();
                column.classList.remove('drag-over');
                
                const chatId = parseInt(e.dataTransfer.getData('text/plain'));
                const newPriority = column.dataset.priority;
                
                this.updateChatPriority(chatId, newPriority);
            });
        });
    }

    updateChatPriority(chatId, newPriority) {
        const chat = this.chats.find(c => c.id === chatId);
        if (chat) {
            chat.priority = newPriority;
            this.saveChats();
            this.renderPriorityQueue();
            
            if (window.showNotification) {
                showNotification(`เปลี่ยนความสำคัญของแชท #${chatId} เป็น ${newPriority}`, 'success');
            }
        }
    }

    changePriority(chatId) {
        const chat = this.chats.find(c => c.id === chatId);
        if (!chat) return;

        const priorityNames = {
            urgent: 'ด่วนมาก',
            high: 'สูง',
            medium: 'ปานกลาง',
            low: 'ต่ำ'
        };

        const currentIndex = this.priorities.indexOf(chat.priority);
        const options = this.priorities.map((p, i) => 
            `${i + 1}. ${priorityNames[p]}${i === currentIndex ? ' (ปัจจุบัน)' : ''}`
        ).join('\n');

        const choice = prompt(`เลือกความสำคัญใหม่:\n${options}\n\nกรุณาใส่หมายเลข (1-4):`);
        const newIndex = parseInt(choice) - 1;

        if (newIndex >= 0 && newIndex < this.priorities.length) {
            this.updateChatPriority(chatId, this.priorities[newIndex]);
        }
    }

    viewChat(chatId) {
        const chat = this.chats.find(c => c.id === chatId);
        if (chat) {
            window.location.href = `chat.html?id=${chatId}&name=${encodeURIComponent(chat.name)}`;
        }
    }

    openSettings() {
        if (!this.settingsModal) {
            this.createSettingsModal();
        }
        this.populateSettingsForm();
        this.settingsModal.style.display = 'flex';
    }

    closeSettingsModal() {
        if (this.settingsModal) {
            this.settingsModal.style.display = 'none';
        }
    }

    createSettingsModal() {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.id = 'prioritySettingsModal';
        modal.innerHTML = `
            <div class="modal-content large">
                <div class="modal-header">
                    <div class="modal-header-left">
                        <i class="fas fa-cog modal-header-icon"></i>
                        <h3>Priority Queue Settings</h3>
                    </div>
                    <button class="close-btn" id="closePrioritySettingsModal">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <form id="prioritySettingsForm">
                        <div class="form-group">
                            <label class="toggle-switch">
                                <input type="checkbox" id="autoAssignToggle">
                                <span class="toggle-slider"></span>
                                <span class="toggle-label">เปิดใช้งานการจัดลำดับอัตโนมัติ</span>
                            </label>
                        </div>
                        <div class="form-group">
                            <label>คำหลักสำหรับการจัดลำดับ (คั่นด้วย , )</label>
                        </div>
                        ${this.priorities.map(priority => `
                            <div class="form-group">
                                <label>${this.getPriorityLabel(priority)} Keywords</label>
                                <textarea id="${priority}KeywordsInput" rows="2" placeholder="คำหลักสำหรับ ${this.getPriorityLabel(priority)}"></textarea>
                            </div>
                        `).join('')}
                        <div class="form-actions">
                            <button type="button" class="cancel-btn" id="cancelPrioritySettings">
                                <i class="fas fa-times"></i>
                                ปิด
                            </button>
                            <button type="button" class="cancel-btn" id="resetPrioritySettings">
                                <i class="fas fa-undo"></i>
                                รีเซ็ตค่าเริ่มต้น
                            </button>
                            <button type="submit" class="save-btn">
                                <i class="fas fa-save"></i>
                                บันทึกการตั้งค่า
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        this.settingsModal = modal;

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeSettingsModal();
            }
        });

        const closeBtn = modal.querySelector('#closePrioritySettingsModal');
        closeBtn?.addEventListener('click', () => this.closeSettingsModal());

        const cancelBtn = modal.querySelector('#cancelPrioritySettings');
        cancelBtn?.addEventListener('click', () => this.closeSettingsModal());

        const form = modal.querySelector('#prioritySettingsForm');
        form?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveSettingsFromForm();
        });

        const resetBtn = modal.querySelector('#resetPrioritySettings');
        resetBtn?.addEventListener('click', () => this.resetSettings());
    }

    getPriorityLabel(priority) {
        const labels = {
            urgent: 'ด่วนมาก',
            high: 'สูง',
            medium: 'ปานกลาง',
            low: 'ต่ำ'
        };
        return labels[priority] || priority;
    }

    populateSettingsForm() {
        if (!this.settingsModal) return;
        const autoAssignToggle = this.settingsModal.querySelector('#autoAssignToggle');
        if (autoAssignToggle) {
            autoAssignToggle.checked = !!this.settings.autoAssignEnabled;
        }

        this.priorities.forEach(priority => {
            const textarea = this.settingsModal.querySelector(`#${priority}KeywordsInput`);
            if (textarea) {
                textarea.value = (this.settings.keywords[priority] || []).join(', ');
            }
        });
    }

    saveSettingsFromForm() {
        if (!this.settingsModal) return;

        const autoAssignToggle = this.settingsModal.querySelector('#autoAssignToggle');
        const newSettings = {
            autoAssignEnabled: autoAssignToggle ? autoAssignToggle.checked : true,
            keywords: {}
        };

        this.priorities.forEach(priority => {
            const textarea = this.settingsModal.querySelector(`#${priority}KeywordsInput`);
            newSettings.keywords[priority] = this.parseKeywords(textarea?.value || '');
        });

        this.settings = newSettings;
        this.saveSettings();
        this.closeSettingsModal();
        showNotification?.('บันทึกการตั้งค่า Priority Queue แล้ว', 'success');
    }

    resetSettings() {
        this.settings = this.getDefaultSettings();
        this.saveSettings();
        this.populateSettingsForm();
        showNotification?.('รีเซ็ตการตั้งค่า Priority Queue แล้ว', 'success');
    }

    parseKeywords(text) {
        return text
            .split(',')
            .map(keyword => keyword.trim())
            .filter(Boolean);
    }

    loadSettings() {
        try {
            const saved = JSON.parse(localStorage.getItem('priorityQueueSettings'));
            if (!saved) {
                return this.getDefaultSettings();
            }
            return {
                ...this.getDefaultSettings(),
                ...saved,
                keywords: {
                    ...this.getDefaultSettings().keywords,
                    ...(saved.keywords || {})
                }
            };
        } catch (error) {
            console.warn('Failed to load priority queue settings, using defaults', error);
            return this.getDefaultSettings();
        }
    }

    getDefaultSettings() {
        return {
            autoAssignEnabled: true,
            keywords: {
                urgent: ['ด่วน', 'เร่งด่วน', 'ฉุกเฉิน', 'urgent', 'emergency'],
                high: ['สำคัญ', 'สำคัญมาก', 'important', 'priority'],
                medium: [],
                low: ['ขอบคุณ', 'thank', 'thanks', 'ok', 'ตกลง']
            }
        };
    }

    saveSettings() {
        localStorage.setItem('priorityQueueSettings', JSON.stringify(this.settings));
    }

    // Auto-assign priority based on keywords
    autoAssignPriority(chat) {
        if (!this.settings.autoAssignEnabled) {
            return chat.priority || 'medium';
        }

        const content = (chat.content || '').toLowerCase();
        const name = (chat.name || '').toLowerCase();
        const matchKeyword = (keywords = []) => keywords.some(kw => {
            const value = kw.toLowerCase();
            return content.includes(value) || name.includes(value);
        });

        if (matchKeyword(this.settings.keywords.urgent)) {
            return 'urgent';
        }
        if (matchKeyword(this.settings.keywords.high)) {
            return 'high';
        }
        if (matchKeyword(this.settings.keywords.low)) {
            return 'low';
        }
        return 'medium';
    }

    addChat(chat) {
        const newChat = {
            ...chat,
            id: Math.max(...this.chats.map(c => c.id), 0) + 1,
            priority: chat.priority || this.autoAssignPriority(chat),
            time: 'เพิ่งเข้ามา'
        };
        this.chats.push(newChat);
        this.saveChats();
        this.renderPriorityQueue();
        return newChat;
    }
}

// Initialize
let priorityQueueManager;
document.addEventListener('DOMContentLoaded', () => {
    priorityQueueManager = new PriorityQueueManager();
});

