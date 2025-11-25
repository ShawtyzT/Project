// AI Characters - Hyper-realistic AI Characters ที่ OneChat มี
// เพิ่มฟีเจอร์นี้ให้โปรเจกต์

class AICharacters {
    constructor() {
        this.characters = [
            {
                id: 'sarah-assistant',
                name: 'Sarah',
                role: 'Personal Assistant',
                avatar: '👩‍💼',
                color: '#4a90e2',
                personality: 'Professional, helpful, efficient',
                specialties: ['Scheduling', 'Email Management', 'Task Organization'],
                voice: 'female-professional',
                description: 'Your reliable personal assistant for daily tasks'
            },
            {
                id: 'alex-developer',
                name: 'Alex',
                role: 'Code Expert',
                avatar: '👨‍💻',
                color: '#2ed573',
                personality: 'Technical, precise, problem-solver',
                specialties: ['Programming', 'Debugging', 'Code Review'],
                voice: 'male-casual',
                description: 'Expert developer ready to help with any coding challenge'
            },
            {
                id: 'emma-creative',
                name: 'Emma',
                role: 'Creative Writer',
                avatar: '👩‍🎨',
                color: '#8b5cf6',
                personality: 'Creative, imaginative, expressive',
                specialties: ['Content Writing', 'Storytelling', 'Marketing Copy'],
                voice: 'female-creative',
                description: 'Unleash your creativity with Emma\'s writing expertise'
            },
            {
                id: 'dr-chen',
                name: 'Dr. Chen',
                role: 'Medical Advisor',
                avatar: '👨‍⚕️',
                color: '#ff4757',
                personality: 'Caring, knowledgeable, cautious',
                specialties: ['Health Advice', 'Symptom Analysis', 'Wellness Tips'],
                voice: 'male-professional',
                description: 'Get reliable health information and advice'
            },
            {
                id: 'professor-smith',
                name: 'Professor Smith',
                role: 'Academic Tutor',
                avatar: '👨‍🏫',
                color: '#ffa502',
                personality: 'Patient, educational, thorough',
                specialties: ['Teaching', 'Research', 'Academic Writing'],
                voice: 'male-professional',
                description: 'Your personal tutor for any subject'
            },
            {
                id: 'luna-therapist',
                name: 'Luna',
                role: 'Mental Health Support',
                avatar: '🧘‍♀️',
                color: '#a55eea',
                personality: 'Empathetic, understanding, supportive',
                specialties: ['Counseling', 'Stress Management', 'Mindfulness'],
                voice: 'female-calm',
                description: 'A supportive companion for mental wellness'
            },
            {
                id: 'mike-business',
                name: 'Mike',
                role: 'Business Strategist',
                avatar: '👔',
                color: '#26de81',
                personality: 'Strategic, analytical, results-driven',
                specialties: ['Business Planning', 'Market Analysis', 'Growth Strategy'],
                voice: 'male-professional',
                description: 'Strategic business advisor for your ventures'
            },
            {
                id: 'sophia-language',
                name: 'Sophia',
                role: 'Language Teacher',
                avatar: '🌍',
                color: '#45aaf2',
                personality: 'Enthusiastic, patient, encouraging',
                specialties: ['Language Learning', 'Translation', 'Cultural Context'],
                voice: 'female-enthusiastic',
                description: 'Master any language with Sophia\'s guidance'
            }
        ];

        this.activeCharacter = null;
        this.init();
    }

    init() {
        this.createCharacterSelector();
        this.loadSavedCharacter();
    }

    createCharacterSelector() {
        // Add character selector to chat interface
        const chatInterface = document.querySelector('.chat-interface') || 
                             document.querySelector('.main-content-area') ||
                             document.body;

        if (!chatInterface) return;

        // Create floating character button
        const characterBtn = document.createElement('button');
        characterBtn.className = 'ai-character-btn';
        characterBtn.id = 'aiCharacterBtn';
        characterBtn.innerHTML = `
            <i class="fas fa-user-astronaut"></i>
            <span>AI Characters</span>
        `;
        characterBtn.onclick = () => this.toggleCharacterModal();

        // Position it appropriately
        characterBtn.style.cssText = `
            position: fixed;
            bottom: 100px;
            right: 20px;
            z-index: 1000;
            background: linear-gradient(135deg, #8b5cf6, #4a90e2);
            color: white;
            border: none;
            padding: 12px 20px;
            border-radius: 25px;
            cursor: pointer;
            box-shadow: 0 4px 15px rgba(139, 92, 246, 0.4);
            display: flex;
            align-items: center;
            gap: 8px;
            font-weight: 600;
            transition: all 0.3s ease;
        `;

        characterBtn.onmouseenter = () => {
            characterBtn.style.transform = 'translateY(-3px)';
            characterBtn.style.boxShadow = '0 6px 20px rgba(139, 92, 246, 0.6)';
        };
        characterBtn.onmouseleave = () => {
            characterBtn.style.transform = 'translateY(0)';
            characterBtn.style.boxShadow = '0 4px 15px rgba(139, 92, 246, 0.4)';
        };

        document.body.appendChild(characterBtn);

        // Create character modal
        this.createCharacterModal();
    }

    createCharacterModal() {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.id = 'aiCharacterModal';
        modal.innerHTML = `
            <div class="modal-content large">
                <div class="modal-header">
                    <div class="modal-header-left">
                        <i class="fas fa-user-astronaut modal-header-icon"></i>
                        <h3>AI Characters</h3>
                    </div>
                    <button class="close-btn" onclick="window.AICharacters?.toggleCharacterModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="characters-grid">
                        ${this.characters.map(char => this.createCharacterCard(char)).join('')}
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    }

    createCharacterCard(character) {
        const isActive = this.activeCharacter?.id === character.id;
        return `
            <div class="character-card ${isActive ? 'active' : ''}" 
                 onclick="window.AICharacters?.selectCharacter('${character.id}')"
                 data-character-id="${character.id}">
                <div class="character-avatar" style="background: ${character.color}20; border-color: ${character.color}">
                    <span class="avatar-emoji">${character.avatar}</span>
                    ${isActive ? '<div class="active-badge"><i class="fas fa-check-circle"></i></div>' : ''}
                </div>
                <div class="character-info">
                    <h4 class="character-name">${character.name}</h4>
                    <p class="character-role">${character.role}</p>
                    <p class="character-description">${character.description}</p>
                    <div class="character-personality">
                        <i class="fas fa-heart"></i>
                        <span>${character.personality}</span>
                    </div>
                    <div class="character-specialties">
                        ${character.specialties.map(spec => 
                            `<span class="specialty-tag">${spec}</span>`
                        ).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    toggleCharacterModal() {
        const modal = document.getElementById('aiCharacterModal');
        if (!modal) return;

        if (modal.style.display === 'flex' || modal.style.display === '') {
            modal.style.display = 'none';
        } else {
            modal.style.display = 'flex';
            // Close other modals
            document.querySelectorAll('.modal').forEach(m => {
                if (m.id !== 'aiCharacterModal') {
                    m.style.display = 'none';
                }
            });
        }
    }

    selectCharacter(characterId) {
        const character = this.characters.find(c => c.id === characterId);
        if (!character) return;

        this.activeCharacter = character;
        this.saveCharacter();
        this.updateCharacterDisplay();
        this.toggleCharacterModal();

        if (typeof showNotification === 'function') {
            showNotification(`เปลี่ยนเป็น ${character.name} (${character.role}) แล้ว`, 'success');
        }

        // Update chat interface to show active character
        this.updateChatWithCharacter();
    }

    updateChatWithCharacter() {
        if (!this.activeCharacter) return;

        // Add character indicator to chat
        const chatHeader = document.querySelector('.chat-header') || 
                          document.querySelector('.header-center');
        
        if (chatHeader) {
            let charIndicator = document.getElementById('activeCharacterIndicator');
            if (!charIndicator) {
                charIndicator = document.createElement('div');
                charIndicator.id = 'activeCharacterIndicator';
                charIndicator.className = 'active-character-indicator';
                chatHeader.appendChild(charIndicator);
            }

            charIndicator.innerHTML = `
                <div class="char-indicator-content" style="border-color: ${this.activeCharacter.color}">
                    <span class="char-avatar-small">${this.activeCharacter.avatar}</span>
                    <div class="char-info-small">
                        <span class="char-name-small">${this.activeCharacter.name}</span>
                        <span class="char-role-small">${this.activeCharacter.role}</span>
                    </div>
                    <button class="char-remove-btn" onclick="window.AICharacters?.clearCharacter()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
        }
    }

    clearCharacter() {
        this.activeCharacter = null;
        localStorage.removeItem('activeAICharacter');
        
        const indicator = document.getElementById('activeCharacterIndicator');
        if (indicator) indicator.remove();

        if (typeof showNotification === 'function') {
            showNotification('ลบ AI Character แล้ว', 'info');
        }
    }

    updateCharacterDisplay() {
        const cards = document.querySelectorAll('.character-card');
        cards.forEach(card => {
            if (card.dataset.characterId === this.activeCharacter?.id) {
                card.classList.add('active');
                if (!card.querySelector('.active-badge')) {
                    const avatar = card.querySelector('.character-avatar');
                    if (avatar) {
                        avatar.innerHTML += '<div class="active-badge"><i class="fas fa-check-circle"></i></div>';
                    }
                }
            } else {
                card.classList.remove('active');
                card.querySelector('.active-badge')?.remove();
            }
        });
    }

    saveCharacter() {
        if (this.activeCharacter) {
            localStorage.setItem('activeAICharacter', JSON.stringify(this.activeCharacter));
        }
    }

    loadSavedCharacter() {
        const saved = localStorage.getItem('activeAICharacter');
        if (saved) {
            try {
                const character = JSON.parse(saved);
                const foundChar = this.characters.find(c => c.id === character.id);
                if (foundChar) {
                    this.activeCharacter = foundChar;
                    this.updateChatWithCharacter();
                }
            } catch (e) {
                console.error('Error loading saved character:', e);
            }
        }
    }

    getActiveCharacter() {
        return this.activeCharacter;
    }

    getCharacterPrompt() {
        if (!this.activeCharacter) return '';
        
        return `You are ${this.activeCharacter.name}, a ${this.activeCharacter.role}. 
Your personality: ${this.activeCharacter.personality}.
Your specialties: ${this.activeCharacter.specialties.join(', ')}.
Please respond in character, maintaining this persona throughout the conversation.`;
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.AICharacters = new AICharacters();
    });
} else {
    window.AICharacters = new AICharacters();
}

