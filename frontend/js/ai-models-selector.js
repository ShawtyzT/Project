// AI Models Selector - เลือกใช้ AI Models หลายตัว (GPT-4, Claude, Gemini, etc.)
// ฟีเจอร์ที่ทำให้ดีกว่า OneChat

class AIModelsSelector {
    constructor() {
        this.models = [
            {
                id: 'gpt-4o',
                name: 'GPT-4o',
                provider: 'OpenAI',
                icon: 'fas fa-brain',
                color: '#10a37f',
                description: 'Most advanced GPT model with vision capabilities',
                capabilities: ['text', 'image', 'code', 'vision'],
                cost: 1,
                speed: 'fast',
                maxTokens: 128000
            },
            {
                id: 'gpt-4-turbo',
                name: 'GPT-4 Turbo',
                provider: 'OpenAI',
                icon: 'fas fa-bolt',
                color: '#10a37f',
                description: 'Faster GPT-4 with extended context',
                capabilities: ['text', 'code'],
                cost: 1,
                speed: 'very-fast',
                maxTokens: 128000
            },
            {
                id: 'claude-3-5-sonnet',
                name: 'Claude 3.5 Sonnet',
                provider: 'Anthropic',
                icon: 'fas fa-robot',
                color: '#d97757',
                description: 'Best-in-class reasoning and analysis',
                capabilities: ['text', 'code', 'analysis'],
                cost: 1,
                speed: 'fast',
                maxTokens: 200000
            },
            {
                id: 'claude-3-opus',
                name: 'Claude 3 Opus',
                provider: 'Anthropic',
                icon: 'fas fa-gem',
                color: '#d97757',
                description: 'Most powerful Claude model',
                capabilities: ['text', 'code', 'analysis'],
                cost: 2,
                speed: 'medium',
                maxTokens: 200000
            },
            {
                id: 'gemini-pro',
                name: 'Gemini Pro',
                provider: 'Google',
                icon: 'fas fa-google',
                color: '#4285f4',
                description: 'Google\'s advanced AI model',
                capabilities: ['text', 'code', 'multimodal'],
                cost: 1,
                speed: 'fast',
                maxTokens: 32000
            },
            {
                id: 'gemini-ultra',
                name: 'Gemini Ultra',
                provider: 'Google',
                icon: 'fas fa-star',
                color: '#4285f4',
                description: 'Google\'s most powerful model',
                capabilities: ['text', 'code', 'multimodal', 'vision'],
                cost: 2,
                speed: 'medium',
                maxTokens: 32000
            },
            {
                id: 'llama-3-70b',
                name: 'Llama 3 70B',
                provider: 'Meta',
                icon: 'fab fa-meta',
                color: '#0081ff',
                description: 'Open-source powerhouse',
                capabilities: ['text', 'code'],
                cost: 0.5,
                speed: 'fast',
                maxTokens: 8000
            },
            {
                id: 'mistral-large',
                name: 'Mistral Large',
                provider: 'Mistral AI',
                icon: 'fas fa-wind',
                color: '#ff6b35',
                description: 'Fast and efficient European AI',
                capabilities: ['text', 'code'],
                cost: 0.5,
                speed: 'very-fast',
                maxTokens: 32000
            }
        ];
        
        this.currentModel = this.models[0];
        this.init();
    }

    init() {
        this.createModelSelector();
        this.loadSavedModel();
    }

    createModelSelector() {
        // Create model selector button in chat interface
        const chatHeader = document.querySelector('.chat-header') || 
                          document.querySelector('.header-right');
        
        if (!chatHeader) return;

        const modelSelector = document.createElement('div');
        modelSelector.className = 'ai-model-selector';
        modelSelector.innerHTML = `
            <button class="model-selector-btn" id="modelSelectorBtn" onclick="window.AIModelsSelector?.toggleModelSelector()">
                <i class="${this.currentModel.icon}" style="color: ${this.currentModel.color}"></i>
                <span class="model-name">${this.currentModel.name}</span>
                <i class="fas fa-chevron-down"></i>
            </button>
            <div class="model-selector-dropdown" id="modelSelectorDropdown">
                <div class="model-selector-header">
                    <h4>เลือก AI Model</h4>
                    <button class="close-dropdown" onclick="window.AIModelsSelector?.toggleModelSelector()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="model-search">
                    <i class="fas fa-search"></i>
                    <input type="text" id="modelSearch" placeholder="ค้นหา model...">
                </div>
                <div class="models-list" id="modelsList">
                    ${this.models.map(model => this.createModelCard(model)).join('')}
                </div>
            </div>
        `;

        // Insert before notification icon
        const notificationIcon = document.getElementById('notificationIcon');
        if (notificationIcon && notificationIcon.parentElement) {
            notificationIcon.parentElement.insertBefore(modelSelector, notificationIcon);
        } else if (chatHeader) {
            chatHeader.appendChild(modelSelector);
        }

        // Add search functionality
        const searchInput = document.getElementById('modelSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => this.filterModels(e.target.value));
        }
    }

    createModelCard(model) {
        const isSelected = model.id === this.currentModel.id;
        return `
            <div class="model-card ${isSelected ? 'selected' : ''}" 
                 onclick="window.AIModelsSelector?.selectModel('${model.id}')"
                 data-model-id="${model.id}">
                <div class="model-card-header">
                    <div class="model-icon" style="background: ${model.color}20; color: ${model.color}">
                        <i class="${model.icon}"></i>
                    </div>
                    <div class="model-info">
                        <div class="model-name-row">
                            <span class="model-name">${model.name}</span>
                            ${isSelected ? '<i class="fas fa-check-circle selected-badge"></i>' : ''}
                        </div>
                        <span class="model-provider">${model.provider}</span>
                    </div>
                    <div class="model-cost">
                        <span class="cost-badge">${model.cost} credit</span>
                    </div>
                </div>
                <p class="model-description">${model.description}</p>
                <div class="model-capabilities">
                    ${model.capabilities.map(cap => 
                        `<span class="capability-badge">${cap}</span>`
                    ).join('')}
                </div>
                <div class="model-stats">
                    <span class="stat-item">
                        <i class="fas fa-tachometer-alt"></i>
                        ${model.speed}
                    </span>
                    <span class="stat-item">
                        <i class="fas fa-database"></i>
                        ${(model.maxTokens / 1000).toFixed(0)}k tokens
                    </span>
                </div>
            </div>
        `;
    }

    filterModels(searchTerm) {
        const modelsList = document.getElementById('modelsList');
        if (!modelsList) return;

        const cards = modelsList.querySelectorAll('.model-card');
        const term = searchTerm.toLowerCase();

        cards.forEach(card => {
            const modelId = card.dataset.modelId;
            const model = this.models.find(m => m.id === modelId);
            
            if (!model) return;

            const matches = 
                model.name.toLowerCase().includes(term) ||
                model.provider.toLowerCase().includes(term) ||
                model.description.toLowerCase().includes(term) ||
                model.capabilities.some(cap => cap.toLowerCase().includes(term));

            card.style.display = matches ? 'block' : 'none';
        });
    }

    toggleModelSelector() {
        const dropdown = document.getElementById('modelSelectorDropdown');
        if (!dropdown) return;

        const isOpen = dropdown.classList.contains('show');
        if (isOpen) {
            dropdown.classList.remove('show');
        } else {
            dropdown.classList.add('show');
            // Close other dropdowns
            document.querySelectorAll('.user-dropdown, .notification-dropdown').forEach(dd => {
                dd.classList.remove('show');
            });
        }
    }

    selectModel(modelId) {
        const model = this.models.find(m => m.id === modelId);
        if (!model) return;

        this.currentModel = model;
        this.saveModel();
        this.updateModelSelector();
        this.toggleModelSelector();

        if (typeof showNotification === 'function') {
            showNotification(`เปลี่ยนเป็น ${model.name} แล้ว`, 'success');
        }
    }

    updateModelSelector() {
        const btn = document.getElementById('modelSelectorBtn');
        if (!btn) return;

        const icon = btn.querySelector('i');
        const nameSpan = btn.querySelector('.model-name');

        if (icon) {
            icon.className = this.currentModel.icon;
            icon.style.color = this.currentModel.color;
        }
        if (nameSpan) {
            nameSpan.textContent = this.currentModel.name;
        }

        // Update selected state in dropdown
        const cards = document.querySelectorAll('.model-card');
        cards.forEach(card => {
            if (card.dataset.modelId === this.currentModel.id) {
                card.classList.add('selected');
                card.querySelector('.selected-badge')?.remove();
                const header = card.querySelector('.model-name-row');
                if (header) {
                    header.innerHTML += '<i class="fas fa-check-circle selected-badge"></i>';
                }
            } else {
                card.classList.remove('selected');
                card.querySelector('.selected-badge')?.remove();
            }
        });
    }

    saveModel() {
        localStorage.setItem('selectedAIModel', JSON.stringify(this.currentModel));
    }

    loadSavedModel() {
        const saved = localStorage.getItem('selectedAIModel');
        if (saved) {
            try {
                const model = JSON.parse(saved);
                const foundModel = this.models.find(m => m.id === model.id);
                if (foundModel) {
                    this.currentModel = foundModel;
                    this.updateModelSelector();
                }
            } catch (e) {
                console.error('Error loading saved model:', e);
            }
        }
    }

    getCurrentModel() {
        return this.currentModel;
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.AIModelsSelector = new AIModelsSelector();
    });
} else {
    window.AIModelsSelector = new AIModelsSelector();
}

