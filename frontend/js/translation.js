// Multi-language Translation System
class TranslationManager {
    constructor() {
        this.supportedLanguages = {
            'th': 'ไทย',
            'en': 'English',
            'zh': '中文',
            'ja': '日本語',
            'ko': '한국어'
        };
        this.defaultSourceLang = 'auto';
        this.defaultTargetLang = 'th';
        this.autoTranslateEnabled = false;
        this.init();
    }

    init() {
        this.createUI();
        this.bindEvents();
        this.loadSettings();
    }

    createUI() {
        // Create toggle button
        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'translation-toggle';
        toggleBtn.id = 'translationToggle';
        toggleBtn.innerHTML = '<i class="fas fa-language"></i>';
        toggleBtn.title = 'Translation';
        
        // Create panel
        const panel = document.createElement('div');
        panel.className = 'translation-panel';
        panel.id = 'translationPanel';
        panel.innerHTML = `
            <div class="translation-header">
                <h3><i class="fas fa-language"></i> Translation</h3>
                <button class="close-btn" id="closeTranslationPanel">&times;</button>
            </div>
            <div class="translation-body">
                <div class="translation-input-group">
                    <label>จากภาษา</label>
                    <select class="translation-select" id="sourceLanguage">
                        <option value="auto">Auto Detect</option>
                        ${Object.entries(this.supportedLanguages).map(([code, name]) => 
                            `<option value="${code}">${name}</option>`
                        ).join('')}
                    </select>
                </div>
                <div class="translation-input-group">
                    <label>เป็นภาษา</label>
                    <select class="translation-select" id="targetLanguage">
                        ${Object.entries(this.supportedLanguages).map(([code, name]) => 
                            `<option value="${code}" ${code === this.defaultTargetLang ? 'selected' : ''}>${name}</option>`
                        ).join('')}
                    </select>
                </div>
                <div class="translation-input-group">
                    <label>ข้อความ</label>
                    <textarea class="translation-textarea" id="translationText" placeholder="พิมพ์ข้อความที่ต้องการแปล..."></textarea>
                </div>
                <button class="translation-button" id="translateBtn">
                    <i class="fas fa-exchange-alt"></i> แปลภาษา
                </button>
                <div class="translation-result" id="translationResult">
                    <div class="translation-result-label">ผลการแปล:</div>
                    <div class="translation-result-text" id="translatedText"></div>
                    <div class="translation-actions">
                        <button class="translation-action-btn" onclick="translationManager.copyTranslation()">
                            <i class="fas fa-copy"></i> คัดลอก
                        </button>
                        <button class="translation-action-btn" onclick="translationManager.insertTranslation()">
                            <i class="fas fa-paper-plane"></i> ใช้ข้อความนี้
                        </button>
                    </div>
                </div>
                <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border-color, rgba(255, 255, 255, 0.1));">
                    <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer;">
                        <input type="checkbox" id="autoTranslateCheckbox" style="width: 18px; height: 18px; cursor: pointer;">
                        <span style="color: var(--text-primary, #fff);">แปลอัตโนมัติเมื่อมีข้อความใหม่</span>
                    </label>
                </div>
            </div>
        `;

        // Create container
        const container = document.createElement('div');
        container.className = 'translation-container';
        container.appendChild(toggleBtn);
        container.appendChild(panel);

        document.body.appendChild(container);

        // Create auto-translate indicator
        const indicator = document.createElement('div');
        indicator.className = 'auto-translate-indicator';
        indicator.id = 'autoTranslateIndicator';
        indicator.innerHTML = '<i class="fas fa-language"></i> Auto-translate: ON';
        document.body.appendChild(indicator);
    }

    bindEvents() {
        const toggleBtn = document.getElementById('translationToggle');
        const panel = document.getElementById('translationPanel');
        const closeBtn = document.getElementById('closeTranslationPanel');
        const translateBtn = document.getElementById('translateBtn');
        const autoTranslateCheckbox = document.getElementById('autoTranslateCheckbox');
        const translationText = document.getElementById('translationText');

        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => this.togglePanel());
        }

        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closePanel());
        }

        if (translateBtn) {
            translateBtn.addEventListener('click', () => this.translate());
        }

        if (autoTranslateCheckbox) {
            autoTranslateCheckbox.addEventListener('change', (e) => {
                this.autoTranslateEnabled = e.target.checked;
                this.saveSettings();
                this.updateAutoTranslateIndicator();
            });
        }

        if (translationText) {
            translationText.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                    e.preventDefault();
                    this.translate();
                }
            });
        }

        // Close panel when clicking outside
        document.addEventListener('click', (e) => {
            if (this.isPanelOpen && panel && !panel.contains(e.target) && !toggleBtn.contains(e.target)) {
                this.closePanel();
            }
        });

        // Auto-translate new messages if enabled
        this.setupAutoTranslate();
    }

    togglePanel() {
        this.isPanelOpen = !this.isPanelOpen;
        const panel = document.getElementById('translationPanel');
        const toggleBtn = document.getElementById('translationToggle');
        
        if (panel) {
            panel.classList.toggle('active', this.isPanelOpen);
        }
        
        if (toggleBtn) {
            toggleBtn.classList.toggle('active', this.isPanelOpen);
        }

        if (this.isPanelOpen) {
            const translationText = document.getElementById('translationText');
            if (translationText) {
                setTimeout(() => translationText.focus(), 100);
            }
        }
    }

    closePanel() {
        this.isPanelOpen = false;
        const panel = document.getElementById('translationPanel');
        const toggleBtn = document.getElementById('translationToggle');
        
        if (panel) {
            panel.classList.remove('active');
        }
        
        if (toggleBtn) {
            toggleBtn.classList.remove('active');
        }
    }

    async translate() {
        const text = document.getElementById('translationText').value.trim();
        const sourceLang = document.getElementById('sourceLanguage').value;
        const targetLang = document.getElementById('targetLanguage').value;
        const resultDiv = document.getElementById('translationResult');
        const translatedText = document.getElementById('translatedText');
        const translateBtn = document.getElementById('translateBtn');

        if (!text) {
            if (window.showNotification) {
                showNotification('กรุณาใส่ข้อความที่ต้องการแปล', 'error');
            }
            return;
        }

        translateBtn.disabled = true;
        translateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> กำลังแปล...';

        try {
            // Simulate translation (in real app, use translation API)
            const translated = await this.performTranslation(text, sourceLang, targetLang);
            
            translatedText.textContent = translated;
            resultDiv.classList.add('active');
            this.lastTranslation = translated;
            
            if (window.showNotification) {
                showNotification('แปลสำเร็จ', 'success');
            }
        } catch (error) {
            console.error('Translation error:', error);
            if (window.showNotification) {
                showNotification('เกิดข้อผิดพลาดในการแปล', 'error');
            }
        } finally {
            translateBtn.disabled = false;
            translateBtn.innerHTML = '<i class="fas fa-exchange-alt"></i> แปลภาษา';
        }
    }

    async performTranslation(text, sourceLang, targetLang) {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 500));

        // Mock translation (in real app, use Google Translate API, DeepL, etc.)
        // For demo purposes, we'll return a mock translation
        const mockTranslations = {
            'th-en': {
                'สวัสดี': 'Hello',
                'ขอบคุณ': 'Thank you',
                'ต้องการความช่วยเหลือ': 'Need help'
            },
            'en-th': {
                'Hello': 'สวัสดี',
                'Thank you': 'ขอบคุณ',
                'Need help': 'ต้องการความช่วยเหลือ'
            }
        };

        const key = `${sourceLang === 'auto' ? 'th' : sourceLang}-${targetLang}`;
        const reverseKey = `${targetLang}-${sourceLang === 'auto' ? 'th' : sourceLang}`;
        
        if (mockTranslations[key] && mockTranslations[key][text]) {
            return mockTranslations[key][text];
        } else if (mockTranslations[reverseKey] && mockTranslations[reverseKey][text]) {
            return mockTranslations[reverseKey][text];
        }

        // Fallback: return text with [Translated] prefix
        return `[Translated to ${this.supportedLanguages[targetLang]}]: ${text}`;
    }

    copyTranslation() {
        if (this.lastTranslation) {
            navigator.clipboard.writeText(this.lastTranslation).then(() => {
                if (window.showNotification) {
                    showNotification('คัดลอกสำเร็จ', 'success');
                }
            });
        }
    }

    insertTranslation() {
        if (this.lastTranslation) {
            const chatInput = document.querySelector('#messageInput') || 
                             document.querySelector('.chat-input input[type="text"]') || 
                             document.querySelector('.chat-input textarea') ||
                             document.querySelector('textarea[placeholder*="พิมพ์ข้อความ"]');
            
            if (chatInput && chatInput.type !== 'file') {
                try {
                    chatInput.value = this.lastTranslation;
                    chatInput.focus();
                    
                    const event = new Event('input', { bubbles: true });
                    chatInput.dispatchEvent(event);
                } catch (error) {
                    console.error('Error setting chat input value:', error);
                }
            }
            this.closePanel();
        }
    }

    setupAutoTranslate() {
        // Observe new messages and auto-translate if enabled
        const observer = new MutationObserver((mutations) => {
            if (!this.autoTranslateEnabled) return;

            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1 && node.classList && node.classList.contains('message')) {
                        this.autoTranslateMessage(node);
                    }
                });
            });
        });

        // Observe chat messages container
        const chatContainer = document.querySelector('#chatMessages, .chat-messages, .messages-container');
        if (chatContainer) {
            observer.observe(chatContainer, { childList: true, subtree: true });
        }
    }

    async autoTranslateMessage(messageElement) {
        const messageText = messageElement.querySelector('.message-content p, .message-text');
        if (!messageText || messageElement.dataset.translated) return;

        const text = messageText.textContent.trim();
        if (!text || text.length < 3) return;

        try {
            const targetLang = document.getElementById('targetLanguage')?.value || this.defaultTargetLang;
            const translated = await this.performTranslation(text, 'auto', targetLang);
            
            const translatedDiv = document.createElement('div');
            translatedDiv.className = 'message-translated';
            translatedDiv.innerHTML = `
                <div class="message-translated-label">แปลเป็น ${this.supportedLanguages[targetLang]}:</div>
                ${translated}
            `;
            
            messageElement.appendChild(translatedDiv);
            messageElement.dataset.translated = 'true';
        } catch (error) {
            console.error('Auto-translate error:', error);
        }
    }

    updateAutoTranslateIndicator() {
        const indicator = document.getElementById('autoTranslateIndicator');
        if (indicator) {
            indicator.classList.toggle('active', this.autoTranslateEnabled);
        }
    }

    loadSettings() {
        const saved = localStorage.getItem('translationSettings');
        if (saved) {
            const settings = JSON.parse(saved);
            this.autoTranslateEnabled = settings.autoTranslate || false;
            this.defaultTargetLang = settings.targetLang || 'th';
            
            const checkbox = document.getElementById('autoTranslateCheckbox');
            const targetSelect = document.getElementById('targetLanguage');
            
            if (checkbox) checkbox.checked = this.autoTranslateEnabled;
            if (targetSelect) targetSelect.value = this.defaultTargetLang;
            
            this.updateAutoTranslateIndicator();
        }
    }

    saveSettings() {
        const settings = {
            autoTranslate: this.autoTranslateEnabled,
            targetLang: document.getElementById('targetLanguage')?.value || this.defaultTargetLang
        };
        localStorage.setItem('translationSettings', JSON.stringify(settings));
    }

    // Add translate button to existing messages
    addTranslateButtonsToMessages() {
        const messages = document.querySelectorAll('.message:not([data-translate-added])');
        messages.forEach(message => {
            const messageText = message.querySelector('.message-content p, .message-text');
            if (messageText && !message.querySelector('.message-translate-btn')) {
                const translateBtn = document.createElement('button');
                translateBtn.className = 'message-translate-btn';
                translateBtn.innerHTML = '<i class="fas fa-language"></i> แปล';
                translateBtn.onclick = () => this.translateMessage(message);
                messageText.appendChild(translateBtn);
                message.dataset.translateAdded = 'true';
            }
        });
    }

    async translateMessage(messageElement) {
        const messageText = messageElement.querySelector('.message-content p, .message-text');
        if (!messageText) return;

        const text = messageText.textContent.trim();
        const targetLang = document.getElementById('targetLanguage')?.value || this.defaultTargetLang;

        try {
            const translated = await this.performTranslation(text, 'auto', targetLang);
            
            let translatedDiv = messageElement.querySelector('.message-translated');
            if (!translatedDiv) {
                translatedDiv = document.createElement('div');
                translatedDiv.className = 'message-translated';
                messageElement.appendChild(translatedDiv);
            }
            
            translatedDiv.innerHTML = `
                <div class="message-translated-label">แปลเป็น ${this.supportedLanguages[targetLang]}:</div>
                ${translated}
            `;
        } catch (error) {
            console.error('Translate message error:', error);
        }
    }
}

// Initialize
let translationManager;
document.addEventListener('DOMContentLoaded', () => {
    translationManager = new TranslationManager();
    
    // Add translate buttons to existing messages
    setTimeout(() => {
        translationManager.addTranslateButtonsToMessages();
    }, 1000);
});

