// Expert Assistants - 45+ Expert Assistants ที่ OneChat มี
// เพิ่มฟีเจอร์นี้ให้โปรเจกต์

class ExpertAssistants {
    constructor() {
        this.assistants = [
            // Writing Assistants
            { id: 'email-writer', name: 'Email Writer', category: 'Writing', icon: 'fas fa-envelope', color: '#4a90e2', description: 'Professional email writing assistant' },
            { id: 'creative-writer', name: 'Creative Writer', category: 'Writing', icon: 'fas fa-pen-fancy', color: '#8b5cf6', description: 'Creative content and storytelling' },
            { id: 'copy-writer', name: 'Copy Writer', category: 'Writing', icon: 'fas fa-ad', color: '#ff6b9d', description: 'Marketing copy and advertisements' },
            { id: 'letter-writer', name: 'Letter Writer', category: 'Writing', icon: 'fas fa-file-alt', color: '#2ed573', description: 'Formal and informal letters' },
            
            // Coding Assistants
            { id: 'python-coder', name: 'Python Coding', category: 'Coding', icon: 'fab fa-python', color: '#3776ab', description: 'Python programming expert' },
            { id: 'javascript-coder', name: 'JavaScript Coding', category: 'Coding', icon: 'fab fa-js', color: '#f7df1e', description: 'JavaScript and web development' },
            { id: 'code-anything', name: 'Code Anything Now (CAN)', category: 'Coding', icon: 'fas fa-code', color: '#26de81', description: 'Code in any language' },
            { id: 'code-reviewer', name: 'Code Reviewer', category: 'Coding', icon: 'fas fa-search', color: '#ffa502', description: 'Review and improve code quality' },
            
            // Academic Assistants
            { id: 'homework-helper', name: 'Homework Helper', category: 'Academic', icon: 'fas fa-book', color: '#45aaf2', description: 'Help with homework and assignments' },
            { id: 'research-assistant', name: 'Research Assistant', category: 'Academic', icon: 'fas fa-search', color: '#a55eea', description: 'Academic research and citations' },
            { id: 'essay-writer', name: 'Essay Writer', category: 'Academic', icon: 'fas fa-file-word', color: '#26de81', description: 'Academic essay writing' },
            { id: 'plagiarism-checker', name: 'Plagiarism Checker', category: 'Academic', icon: 'fas fa-shield-alt', color: '#ff4757', description: 'Check for plagiarism' },
            
            // Business Assistants
            { id: 'business-planner', name: 'Business Planner', category: 'Business', icon: 'fas fa-briefcase', color: '#4a90e2', description: 'Business planning and strategy' },
            { id: 'resume-builder', name: 'Resume Builder', category: 'Business', icon: 'fas fa-file-invoice', color: '#2ed573', description: 'Professional resume creation' },
            { id: 'domain-generator', name: 'Domain Name Generator', category: 'Business', icon: 'fas fa-globe', color: '#8b5cf6', description: 'Generate domain name ideas' },
            { id: 'market-analyst', name: 'Market Analyst', category: 'Business', icon: 'fas fa-chart-line', color: '#ffa502', description: 'Market analysis and insights' },
            
            // Content Assistants
            { id: 'youtube-summarizer', name: 'YouTube Summarizer', category: 'Content', icon: 'fab fa-youtube', color: '#ff0000', description: 'Summarize YouTube videos' },
            { id: 'blog-writer', name: 'Blog Writer', category: 'Content', icon: 'fas fa-blog', color: '#4a90e2', description: 'Blog post creation' },
            { id: 'social-media-writer', name: 'Social Media Writer', category: 'Content', icon: 'fas fa-share-alt', color: '#8b5cf6', description: 'Social media content' },
            { id: 'seo-writer', name: 'SEO Writer', category: 'Content', icon: 'fas fa-search-plus', color: '#2ed573', description: 'SEO-optimized content' },
            
            // Health & Lifestyle
            { id: 'diet-planner', name: 'Diet Planning', category: 'Health', icon: 'fas fa-apple-alt', color: '#2ed573', description: 'Personalized diet plans' },
            { id: 'exercise-planner', name: 'Exercise Planning', category: 'Health', icon: 'fas fa-dumbbell', color: '#ff4757', description: 'Workout routines' },
            { id: 'routine-planner', name: 'Routine Planning', category: 'Health', icon: 'fas fa-calendar-check', color: '#45aaf2', description: 'Daily routine optimization' },
            { id: 'meal-planner', name: 'Meal Planner', category: 'Health', icon: 'fas fa-utensils', color: '#ffa502', description: 'Weekly meal planning' },
            
            // Language & Translation
            { id: 'language-translator', name: 'Language Translator', category: 'Language', icon: 'fas fa-language', color: '#4a90e2', description: 'Multi-language translation' },
            { id: 'grammar-checker', name: 'Grammar Checker', category: 'Language', icon: 'fas fa-spell-check', color: '#8b5cf6', description: 'Grammar and spelling check' },
            { id: 'language-tutor', name: 'Language Tutor', category: 'Language', icon: 'fas fa-graduation-cap', color: '#2ed573', description: 'Learn new languages' },
            
            // Creative & Design
            { id: 'prompt-generator', name: 'Prompt Generation', category: 'Creative', icon: 'fas fa-magic', color: '#8b5cf6', description: 'AI prompt generation' },
            { id: 'story-generator', name: 'Story Generator', category: 'Creative', icon: 'fas fa-book-open', color: '#ff6b9d', description: 'Creative story writing' },
            { id: 'poetry-writer', name: 'Poetry Writer', category: 'Creative', icon: 'fas fa-feather-alt', color: '#a55eea', description: 'Poetry and verse creation' },
            
            // Productivity
            { id: 'task-organizer', name: 'Task Organizer', category: 'Productivity', icon: 'fas fa-tasks', color: '#4a90e2', description: 'Task management and planning' },
            { id: 'meeting-planner', name: 'Meeting Planner', category: 'Productivity', icon: 'fas fa-calendar-alt', color: '#2ed573', description: 'Schedule and plan meetings' },
            { id: 'note-taker', name: 'Note Taker', category: 'Productivity', icon: 'fas fa-sticky-note', color: '#ffa502', description: 'Smart note taking' },
            
            // Analysis & Research
            { id: 'data-analyst', name: 'Data Analyst', category: 'Analysis', icon: 'fas fa-chart-bar', color: '#4a90e2', description: 'Data analysis and insights' },
            { id: 'text-analyzer', name: 'Text Analyzer', category: 'Analysis', icon: 'fas fa-file-alt', color: '#8b5cf6', description: 'Text analysis and insights' },
            { id: 'sentiment-analyzer', name: 'Sentiment Analyzer', category: 'Analysis', icon: 'fas fa-heart', color: '#ff6b9d', description: 'Sentiment analysis' },
            
            // Specialized
            { id: 'legal-advisor', name: 'Legal Advisor', category: 'Specialized', icon: 'fas fa-gavel', color: '#4a90e2', description: 'Legal advice and documents' },
            { id: 'financial-advisor', name: 'Financial Advisor', category: 'Specialized', icon: 'fas fa-dollar-sign', color: '#2ed573', description: 'Financial planning' },
            { id: 'tech-support', name: 'Tech Support', category: 'Specialized', icon: 'fas fa-headset', color: '#ffa502', description: 'Technical troubleshooting' },
            { id: 'career-counselor', name: 'Career Counselor', category: 'Specialized', icon: 'fas fa-user-tie', color: '#8b5cf6', description: 'Career guidance' }
        ];

        this.activeAssistant = null;
        this.init();
    }

    init() {
        this.createAssistantSelector();
        this.loadSavedAssistant();
    }

    createAssistantSelector() {
        // Create assistant selector in chat or dashboard
        const chatInterface = document.querySelector('.chat-interface') || 
                             document.querySelector('.main-content-area');
        
        if (!chatInterface) return;

        // Add assistant button to menu or header
        const menu = document.getElementById('appMenu');
        if (menu) {
            const assistantBtn = document.createElement('button');
            assistantBtn.className = 'menu-btn';
            assistantBtn.dataset.action = 'expert-assistants';
            assistantBtn.title = 'Expert Assistants';
            assistantBtn.innerHTML = `
                <i class="fas fa-user-graduate"></i>
                <span class="menu-label">Expert Assistants</span>
            `;
            assistantBtn.onclick = () => this.toggleAssistantModal();
            
            // Insert after templates button
            const templatesBtn = menu.querySelector('[data-action="templates"]');
            if (templatesBtn && templatesBtn.parentElement) {
                templatesBtn.parentElement.insertBefore(assistantBtn, templatesBtn.nextSibling);
            } else {
                menu.appendChild(assistantBtn);
            }
        }

        this.createAssistantModal();
    }

    createAssistantModal() {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.id = 'expertAssistantsModal';
        modal.innerHTML = `
            <div class="modal-content large">
                <div class="modal-header">
                    <div class="modal-header-left">
                        <i class="fas fa-user-graduate modal-header-icon"></i>
                        <h3>Expert Assistants (${this.assistants.length}+)</h3>
                    </div>
                    <button class="close-btn" onclick="window.ExpertAssistants?.toggleAssistantModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="assistant-search">
                        <i class="fas fa-search"></i>
                        <input type="text" id="assistantSearch" placeholder="ค้นหา assistant...">
                        <select id="categoryFilter" onchange="window.ExpertAssistants?.filterAssistants()">
                            <option value="">ทุกหมวดหมู่</option>
                            ${[...new Set(this.assistants.map(a => a.category))].map(cat => 
                                `<option value="${cat}">${cat}</option>`
                            ).join('')}
                        </select>
                    </div>
                    <div class="assistants-grid" id="assistantsGrid">
                        ${this.createAssistantsByCategory()}
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Add search functionality
        const searchInput = document.getElementById('assistantSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => this.filterAssistants());
        }
    }

    createAssistantsByCategory() {
        const categories = [...new Set(this.assistants.map(a => a.category))];
        let html = '';

        categories.forEach(category => {
            const categoryAssistants = this.assistants.filter(a => a.category === category);
            html += `
                <div class="assistant-category" data-category="${category}">
                    <h4 class="category-title">
                        <i class="fas fa-folder"></i>
                        ${category}
                        <span class="category-count">${categoryAssistants.length}</span>
                    </h4>
                    <div class="assistants-category-grid">
                        ${categoryAssistants.map(assistant => this.createAssistantCard(assistant)).join('')}
                    </div>
                </div>
            `;
        });

        return html;
    }

    createAssistantCard(assistant) {
        const isActive = this.activeAssistant?.id === assistant.id;
        return `
            <div class="assistant-card ${isActive ? 'active' : ''}" 
                 onclick="window.ExpertAssistants?.selectAssistant('${assistant.id}')"
                 data-assistant-id="${assistant.id}"
                 data-category="${assistant.category}">
                <div class="assistant-icon" style="background: ${assistant.color}20; color: ${assistant.color}">
                    <i class="${assistant.icon}"></i>
                </div>
                <div class="assistant-info">
                    <h5 class="assistant-name">${assistant.name}</h5>
                    <p class="assistant-description">${assistant.description}</p>
                    <span class="assistant-category-badge">${assistant.category}</span>
                </div>
                ${isActive ? '<div class="active-indicator"><i class="fas fa-check-circle"></i></div>' : ''}
            </div>
        `;
    }

    filterAssistants() {
        const searchInput = document.getElementById('assistantSearch');
        const categoryFilter = document.getElementById('categoryFilter');
        const searchTerm = (searchInput?.value || '').toLowerCase();
        const selectedCategory = categoryFilter?.value || '';

        const cards = document.querySelectorAll('.assistant-card');
        const categories = document.querySelectorAll('.assistant-category');

        cards.forEach(card => {
            const assistantId = card.dataset.assistantId;
            const assistant = this.assistants.find(a => a.id === assistantId);
            if (!assistant) return;

            const matchesSearch = 
                assistant.name.toLowerCase().includes(searchTerm) ||
                assistant.description.toLowerCase().includes(searchTerm) ||
                assistant.category.toLowerCase().includes(searchTerm);

            const matchesCategory = !selectedCategory || assistant.category === selectedCategory;

            card.style.display = (matchesSearch && matchesCategory) ? 'flex' : 'none';
        });

        // Show/hide categories
        categories.forEach(category => {
            const categoryCards = category.querySelectorAll('.assistant-card');
            const visibleCards = Array.from(categoryCards).filter(card => 
                card.style.display !== 'none'
            );
            category.style.display = visibleCards.length > 0 ? 'block' : 'none';
        });
    }

    toggleAssistantModal() {
        const modal = document.getElementById('expertAssistantsModal');
        if (!modal) return;

        if (modal.style.display === 'flex' || modal.style.display === '') {
            modal.style.display = 'none';
        } else {
            modal.style.display = 'flex';
        }
    }

    selectAssistant(assistantId) {
        const assistant = this.assistants.find(a => a.id === assistantId);
        if (!assistant) return;

        this.activeAssistant = assistant;
        this.saveAssistant();
        this.updateAssistantDisplay();
        this.toggleAssistantModal();

        if (typeof showNotification === 'function') {
            showNotification(`เลือก ${assistant.name} แล้ว`, 'success');
        }

        // Update chat interface
        this.updateChatWithAssistant();
    }

    updateChatWithAssistant() {
        if (!this.activeAssistant) return;

        const chatHeader = document.querySelector('.chat-header') || 
                          document.querySelector('.header-center');
        
        if (chatHeader) {
            let assistantIndicator = document.getElementById('activeAssistantIndicator');
            if (!assistantIndicator) {
                assistantIndicator = document.createElement('div');
                assistantIndicator.id = 'activeAssistantIndicator';
                assistantIndicator.className = 'active-assistant-indicator';
                chatHeader.appendChild(assistantIndicator);
            }

            assistantIndicator.innerHTML = `
                <div class="assistant-indicator-content" style="border-color: ${this.activeAssistant.color}">
                    <div class="assistant-icon-small" style="background: ${this.activeAssistant.color}20; color: ${this.activeAssistant.color}">
                        <i class="${this.activeAssistant.icon}"></i>
                    </div>
                    <div class="assistant-info-small">
                        <span class="assistant-name-small">${this.activeAssistant.name}</span>
                        <span class="assistant-category-small">${this.activeAssistant.category}</span>
                    </div>
                    <button class="assistant-remove-btn" onclick="window.ExpertAssistants?.clearAssistant()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
        }
    }

    clearAssistant() {
        this.activeAssistant = null;
        localStorage.removeItem('activeExpertAssistant');
        
        const indicator = document.getElementById('activeAssistantIndicator');
        if (indicator) indicator.remove();

        if (typeof showNotification === 'function') {
            showNotification('ลบ Expert Assistant แล้ว', 'info');
        }
    }

    updateAssistantDisplay() {
        const cards = document.querySelectorAll('.assistant-card');
        cards.forEach(card => {
            if (card.dataset.assistantId === this.activeAssistant?.id) {
                card.classList.add('active');
                if (!card.querySelector('.active-indicator')) {
                    card.innerHTML += '<div class="active-indicator"><i class="fas fa-check-circle"></i></div>';
                }
            } else {
                card.classList.remove('active');
                card.querySelector('.active-indicator')?.remove();
            }
        });
    }

    saveAssistant() {
        if (this.activeAssistant) {
            localStorage.setItem('activeExpertAssistant', JSON.stringify(this.activeAssistant));
        }
    }

    loadSavedAssistant() {
        const saved = localStorage.getItem('activeExpertAssistant');
        if (saved) {
            try {
                const assistant = JSON.parse(saved);
                const foundAssistant = this.assistants.find(a => a.id === assistant.id);
                if (foundAssistant) {
                    this.activeAssistant = foundAssistant;
                    this.updateChatWithAssistant();
                }
            } catch (e) {
                console.error('Error loading saved assistant:', e);
            }
        }
    }

    getActiveAssistant() {
        return this.activeAssistant;
    }

    getAssistantPrompt() {
        if (!this.activeAssistant) return '';
        
        return `You are an expert ${this.activeAssistant.name} assistant specialized in ${this.activeAssistant.category}.
${this.activeAssistant.description}
Please provide expert-level assistance in your field of expertise.`;
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.ExpertAssistants = new ExpertAssistants();
    });
} else {
    window.ExpertAssistants = new ExpertAssistants();
}

