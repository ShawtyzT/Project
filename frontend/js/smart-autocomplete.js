// Smart Auto-complete - เสนอข้อความอัตโนมัติแบบ AI
// เรียนรู้จากข้อความที่เคยส่ง และแนะนำข้อความที่เหมาะสม

class SmartAutocomplete {
    constructor() {
        this.suggestions = [];
        this.messageHistory = [];
        this.context = '';
        this.init();
    }

    init() {
        // Load message history from localStorage
        this.loadHistory();
        
        // Setup input listeners
        this.setupInputListeners();
    }

    loadHistory() {
        try {
            const history = localStorage.getItem('messageHistory');
            if (history) {
                this.messageHistory = JSON.parse(history);
            }
        } catch (e) {
            console.error('Error loading message history:', e);
        }
    }

    saveHistory() {
        try {
            // Keep only last 100 messages
            const recent = this.messageHistory.slice(-100);
            localStorage.setItem('messageHistory', JSON.stringify(recent));
        } catch (e) {
            console.error('Error saving message history:', e);
        }
    }

    addToHistory(message, context = '') {
        this.messageHistory.push({
            message,
            context,
            timestamp: Date.now()
        });
        this.saveHistory();
    }

    setupInputListeners() {
        // Find message input
        const messageInput = document.getElementById('messageInput');
        if (!messageInput) {
            // Wait for input to be available
            setTimeout(() => this.setupInputListeners(), 1000);
            return;
        }

        let suggestionTimeout;
        let suggestionContainer = null;

        messageInput.addEventListener('input', (e) => {
            const value = e.target.value;
            
            clearTimeout(suggestionTimeout);
            
            if (value.length > 0) {
                suggestionTimeout = setTimeout(() => {
                    this.showSuggestions(value, messageInput);
                }, 300);
            } else {
                this.hideSuggestions();
            }
        });

        messageInput.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Tab') {
                e.preventDefault();
                this.handleSuggestionNavigation(e.key);
            } else if (e.key === 'Enter' && suggestionContainer && suggestionContainer.querySelector('.suggestion-item.selected')) {
                e.preventDefault();
                this.acceptSuggestion();
            }
        });

        // Hide suggestions when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.smart-autocomplete')) {
                this.hideSuggestions();
            }
        });
    }

    showSuggestions(input, inputElement) {
        // Update context from recent messages
        this.updateContext();

        // Get suggestions
        const suggestions = this.generateSuggestions(input);

        if (suggestions.length === 0) {
            this.hideSuggestions();
            return;
        }

        // Create or update suggestion container
        let container = document.querySelector('.smart-autocomplete-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'smart-autocomplete-container';
            document.body.appendChild(container);
        }

        // Position container
        const rect = inputElement.getBoundingClientRect();
        container.style.top = `${rect.top - 10}px`;
        container.style.left = `${rect.left}px`;
        container.style.width = `${rect.width}px`;
        container.style.display = 'block';

        // Render suggestions
        container.innerHTML = `
            <div class="smart-autocomplete-header">
                <i class="fas fa-magic"></i>
                <span>แนะนำข้อความ</span>
            </div>
            <div class="smart-autocomplete-list">
                ${suggestions.map((sugg, index) => `
                    <div class="smart-autocomplete-item ${index === 0 ? 'selected' : ''}" 
                         data-suggestion="${sugg.replace(/"/g, '&quot;')}">
                        <i class="fas fa-lightbulb"></i>
                        <span>${this.highlightMatch(sugg, input)}</span>
                    </div>
                `).join('')}
            </div>
        `;

        // Add click handlers
        container.querySelectorAll('.smart-autocomplete-item').forEach(item => {
            item.addEventListener('click', () => {
                const suggestion = item.dataset.suggestion;
                this.applySuggestion(suggestion, inputElement);
            });
        });

        this.suggestions = suggestions;
    }

    generateSuggestions(input) {
        const suggestions = [];
        const inputLower = input.toLowerCase();

        // 1. Check message history for similar patterns
        const similarMessages = this.messageHistory
            .filter(msg => {
                const msgLower = msg.message.toLowerCase();
                return msgLower.includes(inputLower) || inputLower.includes(msgLower.substring(0, inputLower.length));
            })
            .slice(0, 3)
            .map(msg => msg.message);

        suggestions.push(...similarMessages);

        // 2. Common Thai responses
        const commonResponses = [
            'สวัสดีครับ ยินดีต้อนรับ',
            'ขอบคุณครับ',
            'กรุณารอสักครู่ครับ',
            'มีอะไรให้ช่วยเหลือไหมครับ',
            'เข้าใจครับ',
            'ขออภัยครับ',
            'จะติดต่อกลับไปในไม่ช้าครับ',
            'ขอบคุณสำหรับการติดต่อครับ'
        ];

        commonResponses.forEach(response => {
            if (response.toLowerCase().includes(inputLower) || inputLower.length < 3) {
                if (!suggestions.includes(response)) {
                    suggestions.push(response);
                }
            }
        });

        // 3. Context-based suggestions
        if (this.context) {
            const contextSuggestions = this.getContextSuggestions(this.context);
            suggestions.push(...contextSuggestions);
        }

        // 4. Smart completion based on input
        if (input.length > 0) {
            const completions = this.getCompletions(input);
            suggestions.push(...completions);
        }

        // Remove duplicates and limit
        return [...new Set(suggestions)].slice(0, 5);
    }

    getContextSuggestions(context) {
        // Analyze context and suggest appropriate responses
        const contextLower = context.toLowerCase();
        const suggestions = [];

        if (contextLower.includes('คำถาม') || contextLower.includes('question')) {
            suggestions.push('กรุณารอสักครู่ครับ กำลังตรวจสอบข้อมูลให้ครับ');
        }

        if (contextLower.includes('ขอบคุณ') || contextLower.includes('thank')) {
            suggestions.push('ยินดีครับ มีอะไรให้ช่วยเหลือเพิ่มเติมไหมครับ');
        }

        if (contextLower.includes('ปัญหา') || contextLower.includes('problem')) {
            suggestions.push('ขออภัยสำหรับความไม่สะดวกครับ จะแก้ไขให้เร็วที่สุดครับ');
        }

        return suggestions;
    }

    getCompletions(input) {
        // Generate completions based on input start
        const completions = [];

        if (input.toLowerCase().startsWith('สวัสดี')) {
            completions.push('สวัสดีครับ ยินดีต้อนรับ มีอะไรให้ช่วยเหลือไหมครับ');
        }

        if (input.toLowerCase().startsWith('ขอบคุณ')) {
            completions.push('ยินดีครับ มีอะไรให้ช่วยเหลือเพิ่มเติมไหมครับ');
        }

        if (input.toLowerCase().startsWith('ขอ')) {
            completions.push('ขออภัยครับ กำลังตรวจสอบข้อมูลให้ครับ');
        }

        return completions;
    }

    updateContext() {
        // Get recent messages for context
        const messages = document.querySelectorAll('.message:not(.admin-message)');
        const recentMessages = Array.from(messages).slice(-3).map(msg => {
            const text = msg.querySelector('.message-text');
            return text ? text.textContent : '';
        }).join(' ');

        this.context = recentMessages;
    }

    highlightMatch(text, query) {
        if (!query) return text;
        const regex = new RegExp(`(${query})`, 'gi');
        return text.replace(regex, '<mark>$1</mark>');
    }

    handleSuggestionNavigation(key) {
        const container = document.querySelector('.smart-autocomplete-container');
        if (!container) return;

        const items = container.querySelectorAll('.smart-autocomplete-item');
        const selected = container.querySelector('.smart-autocomplete-item.selected');
        
        if (items.length === 0) return;

        let selectedIndex = Array.from(items).indexOf(selected);
        
        if (key === 'ArrowDown' || key === 'Tab') {
            selectedIndex = (selectedIndex + 1) % items.length;
        } else if (key === 'ArrowUp') {
            selectedIndex = selectedIndex <= 0 ? items.length - 1 : selectedIndex - 1;
        }

        items.forEach((item, index) => {
            item.classList.toggle('selected', index === selectedIndex);
        });

        items[selectedIndex].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    acceptSuggestion() {
        const selected = document.querySelector('.smart-autocomplete-item.selected');
        if (selected) {
            const suggestion = selected.dataset.suggestion;
            const input = document.getElementById('messageInput');
            if (input) {
                this.applySuggestion(suggestion, input);
            }
        }
    }

    applySuggestion(suggestion, inputElement) {
        if (inputElement.type === 'file') {
            console.warn('Cannot set value on file input');
            return;
        }
        try {
            inputElement.value = suggestion;
            inputElement.focus();
            this.hideSuggestions();
            
            // Trigger input event
            inputElement.dispatchEvent(new Event('input', { bubbles: true }));
        } catch (error) {
            console.error('Error setting input value:', error);
        }
    }

    hideSuggestions() {
        const container = document.querySelector('.smart-autocomplete-container');
        if (container) {
            container.style.display = 'none';
        }
    }
}

// Initialize smart autocomplete
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.smartAutocomplete = new SmartAutocomplete();
    });
} else {
    window.smartAutocomplete = new SmartAutocomplete();
}

// Hook into message sending to save to history
const originalSendMessage = window.sendMessage;
window.sendMessage = function() {
    const input = document.getElementById('messageInput');
    if (input && input.value.trim() && window.smartAutocomplete) {
        window.smartAutocomplete.addToHistory(input.value.trim());
    }
    if (originalSendMessage) {
        originalSendMessage.apply(this, arguments);
    }
};

