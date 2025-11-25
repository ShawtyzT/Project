// Knowledge Base System
class KnowledgeBaseManager {
    constructor() {
        this.articles = this.loadArticles();
        this.currentFilter = 'all';
        this.searchQuery = '';
        this.init();
    }

    init() {
        this.renderKnowledgeBase();
        this.bindEvents();
    }

    loadArticles() {
        const saved = localStorage.getItem('knowledgeBase');
        if (saved) {
            return JSON.parse(saved);
        }
        // Default articles
        return [
            {
                id: 1,
                title: 'วิธีการตอบแชทลูกค้า',
                description: 'คู่มือการตอบแชทลูกค้าอย่างมืออาชีพ พร้อมตัวอย่างข้อความและเทคนิคต่างๆ',
                content: `
# วิธีการตอบแชทลูกค้า

## หลักการพื้นฐาน

1. **ตอบกลับทันที** - ลูกค้าต้องการความช่วยเหลืออย่างรวดเร็ว
2. **ใช้ภาษาที่เป็นมิตร** - สร้างบรรยากาศที่ดีในการสนทนา
3. **ฟังให้เข้าใจ** - ต้องเข้าใจปัญหาของลูกค้าก่อนตอบ

## ตัวอย่างข้อความทักทาย

- สวัสดีครับ ยินดีต้อนรับครับ มีอะไรให้ช่วยเหลือไหมครับ?
- ขอบคุณที่ติดต่อมา เรายินดีช่วยเหลือครับ

## ตัวอย่างข้อความตอบกลับ

- ขอบคุณสำหรับคำถามครับ เราจะตรวจสอบและตอบกลับให้ทันทีครับ
- ขออภัยในความไม่สะดวก เราจะแก้ไขให้ทันทีครับ
                `,
                category: 'การตอบแชท',
                tags: ['การตอบแชท', 'ลูกค้า', 'customer service'],
                views: 0,
                helpful: 0,
                createdAt: new Date().toISOString()
            },
            {
                id: 2,
                title: 'การจัดการแชทที่มีปัญหา',
                description: 'วิธีการจัดการกับลูกค้าที่ไม่พอใจหรือมีปัญหา',
                content: `
# การจัดการแชทที่มีปัญหา

## ขั้นตอนการจัดการ

1. **ฟังปัญหาให้ครบ** - อย่าขัดจังหวะลูกค้า
2. **แสดงความเข้าใจ** - บอกว่าคุณเข้าใจปัญหา
3. **เสนอวิธีแก้ไข** - ให้ทางเลือกที่ชัดเจน
4. **ติดตามผล** - ตรวจสอบว่าปัญหาถูกแก้ไขแล้ว

## ตัวอย่างข้อความ

- ขออภัยในความไม่สะดวกครับ เราจะแก้ไขให้ทันทีครับ
- ขอบคุณที่แจ้งปัญหา เราจะตรวจสอบและแก้ไขให้เร็วที่สุดครับ
                `,
                category: 'การจัดการปัญหา',
                tags: ['ปัญหา', 'complaint', 'issue'],
                views: 0,
                helpful: 0,
                createdAt: new Date().toISOString()
            },
            {
                id: 3,
                title: 'การใช้ Template',
                description: 'วิธีการใช้ Template เพื่อตอบแชทได้เร็วขึ้น',
                content: `
# การใช้ Template

## ข้อดีของ Template

- ตอบแชทได้เร็วขึ้น
- ข้อความสม่ำเสมอ
- ลดข้อผิดพลาด

## วิธีใช้

1. เปิดเมนู Template
2. เลือก Template ที่เหมาะสม
3. แก้ไขให้เหมาะกับสถานการณ์
4. ส่งข้อความ
                `,
                category: 'เทคนิค',
                tags: ['template', 'เทคนิค', 'efficiency'],
                views: 0,
                helpful: 0,
                createdAt: new Date().toISOString()
            }
        ];
    }

    saveArticles() {
        localStorage.setItem('knowledgeBase', JSON.stringify(this.articles));
    }

    renderKnowledgeBase() {
        const container = document.getElementById('knowledgeBaseContainer');
        if (!container) return;

        const filtered = this.getFilteredArticles();

        container.innerHTML = `
            <div class="knowledge-base-header">
                <h2>
                    <i class="fas fa-book"></i>
                    ฐานความรู้ (Knowledge Base)
                </h2>
                <button class="action-btn primary" onclick="knowledgeBaseManager.openAddModal()">
                    <i class="fas fa-plus"></i> เพิ่มบทความ
                </button>
            </div>
            
            <div class="knowledge-base-search">
                <i class="fas fa-search knowledge-base-search-icon"></i>
                <input type="text" id="knowledgeSearch" placeholder="ค้นหาบทความ...">
            </div>
            
            <div class="knowledge-base-filters">
                <button class="knowledge-filter-btn ${this.currentFilter === 'all' ? 'active' : ''}" 
                        onclick="knowledgeBaseManager.setFilter('all')">
                    <i class="fas fa-th"></i> ทั้งหมด
                </button>
                <button class="knowledge-filter-btn ${this.currentFilter === 'การตอบแชท' ? 'active' : ''}" 
                        onclick="knowledgeBaseManager.setFilter('การตอบแชท')">
                    <i class="fas fa-comments"></i> การตอบแชท
                </button>
                <button class="knowledge-filter-btn ${this.currentFilter === 'การจัดการปัญหา' ? 'active' : ''}" 
                        onclick="knowledgeBaseManager.setFilter('การจัดการปัญหา')">
                    <i class="fas fa-exclamation-triangle"></i> การจัดการปัญหา
                </button>
                <button class="knowledge-filter-btn ${this.currentFilter === 'เทคนิค' ? 'active' : ''}" 
                        onclick="knowledgeBaseManager.setFilter('เทคนิค')">
                    <i class="fas fa-lightbulb"></i> เทคนิค
                </button>
            </div>
            
            <div class="knowledge-base-grid" id="knowledgeGrid">
                ${this.renderArticles(filtered)}
            </div>
        `;

        this.bindSearchEvents();
    }

    renderArticles(articles) {
        if (articles.length === 0) {
            return `
                <div style="grid-column: 1 / -1; text-align: center; padding: 4rem; color: var(--text-muted, rgba(255, 255, 255, 0.6));">
                    <i class="fas fa-inbox" style="font-size: 4rem; margin-bottom: 1rem; opacity: 0.3;"></i>
                    <p style="font-size: 1.1rem;">ไม่พบบทความ</p>
                </div>
            `;
        }

        return articles.map(article => `
            <div class="knowledge-item" onclick="knowledgeBaseManager.viewArticle(${article.id})">
                <div class="knowledge-item-category">${article.category}</div>
                <div class="knowledge-item-header">
                    <div class="knowledge-item-title">${this.highlightSearch(article.title)}</div>
                    <div class="knowledge-item-description">${this.highlightSearch(article.description)}</div>
                </div>
                <div class="knowledge-item-footer">
                    <div class="knowledge-item-tags">
                        ${article.tags.slice(0, 3).map(tag => 
                            `<span class="knowledge-tag">${tag}</span>`
                        ).join('')}
                    </div>
                    <div class="knowledge-item-actions">
                        <button class="knowledge-action-btn" onclick="event.stopPropagation(); knowledgeBaseManager.quickInsert(${article.id})" title="ใช้ข้อความนี้">
                            <i class="fas fa-paper-plane"></i>
                        </button>
                        <button class="knowledge-action-btn" onclick="event.stopPropagation(); knowledgeBaseManager.editArticle(${article.id})" title="แก้ไข">
                            <i class="fas fa-edit"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    highlightSearch(text) {
        if (!this.searchQuery) return text;
        const regex = new RegExp(`(${this.searchQuery})`, 'gi');
        return text.replace(regex, '<span class="knowledge-search-highlight">$1</span>');
    }

    getFilteredArticles() {
        let filtered = this.articles;

        // Filter by category
        if (this.currentFilter !== 'all') {
            filtered = filtered.filter(article => article.category === this.currentFilter);
        }

        // Filter by search query
        if (this.searchQuery) {
            const query = this.searchQuery.toLowerCase();
            filtered = filtered.filter(article =>
                article.title.toLowerCase().includes(query) ||
                article.description.toLowerCase().includes(query) ||
                article.content.toLowerCase().includes(query) ||
                article.tags.some(tag => tag.toLowerCase().includes(query))
            );
        }

        return filtered;
    }

    setFilter(category) {
        this.currentFilter = category;
        this.renderKnowledgeBase();
    }

    bindSearchEvents() {
        const searchInput = document.getElementById('knowledgeSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchQuery = e.target.value;
                this.renderKnowledgeBase();
            });
        }
    }

    bindEvents() {
        // Keyboard shortcut: Ctrl/Cmd + K to open knowledge base
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k' && e.shiftKey) {
                e.preventDefault();
                this.openKnowledgeBase();
            }
        });
    }

    viewArticle(id) {
        const article = this.articles.find(a => a.id === id);
        if (!article) return;

        // Increment views
        article.views++;
        this.saveArticles();

        // Show modal
        const modal = document.getElementById('knowledgeDetailModal') || this.createDetailModal();
        modal.innerHTML = `
            <div class="modal-content large">
                <div class="modal-header">
                    <h3>${article.title}</h3>
                    <button class="close-btn" onclick="knowledgeBaseManager.closeDetailModal()">&times;</button>
                </div>
                <div class="modal-body knowledge-detail-content">
                    <div class="knowledge-detail-header">
                        <div class="knowledge-detail-title">${article.title}</div>
                        <div class="knowledge-detail-meta">
                            <span><i class="fas fa-folder"></i> ${article.category}</span>
                            <span><i class="fas fa-eye"></i> ${article.views} ครั้ง</span>
                            <span><i class="fas fa-tags"></i> ${article.tags.join(', ')}</span>
                        </div>
                    </div>
                    <div class="knowledge-detail-body">
                        ${this.formatContent(article.content)}
                    </div>
                    <div class="knowledge-detail-actions">
                        <button class="knowledge-quick-insert" onclick="knowledgeBaseManager.quickInsert(${article.id})">
                            <i class="fas fa-paper-plane"></i> ใช้ข้อความนี้
                        </button>
                        <button class="action-btn secondary" onclick="knowledgeBaseManager.markHelpful(${article.id})">
                            <i class="fas fa-thumbs-up"></i> มีประโยชน์
                        </button>
                    </div>
                </div>
            </div>
        `;
        modal.classList.add('active');
    }

    formatContent(content) {
        // Simple markdown-like formatting
        return content
            .replace(/^# (.*$)/gim, '<h1>$1</h1>')
            .replace(/^## (.*$)/gim, '<h2>$1</h2>')
            .replace(/^### (.*$)/gim, '<h3>$1</h3>')
            .replace(/^\* (.*$)/gim, '<li>$1</li>')
            .replace(/^- (.*$)/gim, '<li>$1</li>')
            .replace(/\n\n/g, '</p><p>')
            .replace(/^(.+)$/gim, '<p>$1</p>');
    }

    createDetailModal() {
        const modal = document.createElement('div');
        modal.className = 'modal knowledge-detail-modal';
        modal.id = 'knowledgeDetailModal';
        document.body.appendChild(modal);
        return modal;
    }

    closeDetailModal() {
        const modal = document.getElementById('knowledgeDetailModal');
        if (modal) {
            modal.classList.remove('active');
        }
    }

    quickInsert(id) {
        const article = this.articles.find(a => a.id === id);
        if (!article) return;

        // Insert into chat input if available (exclude file inputs)
        const chatInput = document.querySelector('#messageInput') || 
                         document.querySelector('.chat-input input[type="text"]') || 
                         document.querySelector('.chat-input textarea') ||
                         document.querySelector('textarea[placeholder*="พิมพ์ข้อความ"]');
        
        if (chatInput && chatInput.type !== 'file') {
            try {
                // Extract first paragraph or first few sentences
                const content = article.content.split('\n\n')[0] || article.content.substring(0, 200);
                chatInput.value = content.trim();
                chatInput.focus();
                
                // Trigger input event
                const event = new Event('input', { bubbles: true });
                chatInput.dispatchEvent(event);
            } catch (error) {
                console.error('Error setting chat input value:', error);
            }
        }

        this.closeDetailModal();

        if (window.showNotification) {
            showNotification(`ใช้บทความ: ${article.title}`, 'success');
        }
    }

    markHelpful(id) {
        const article = this.articles.find(a => a.id === id);
        if (article) {
            article.helpful++;
            this.saveArticles();
            
            if (window.showNotification) {
                showNotification('ขอบคุณสำหรับการให้คะแนน', 'success');
            }
        }
    }

    openAddModal() {
        const modal = document.getElementById('knowledgeAddModal') || this.createAddModal();
        const form = document.getElementById('knowledgeAddForm');
        if (form) {
            form.reset();
            form.dataset.editId = '';
        }
        modal.classList.add('active');
    }

    createAddModal() {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.id = 'knowledgeAddModal';
        modal.innerHTML = `
            <div class="modal-content large">
                <div class="modal-header">
                    <h3 id="knowledgeModalTitle">เพิ่มบทความ</h3>
                    <button class="close-btn" onclick="knowledgeBaseManager.closeAddModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <form class="knowledge-form" id="knowledgeAddForm">
                        <div class="knowledge-form-group">
                            <label>หัวข้อ</label>
                            <input type="text" id="knowledgeTitle" required>
                        </div>
                        <div class="knowledge-form-group">
                            <label>คำอธิบาย</label>
                            <textarea id="knowledgeDescription" rows="3" required></textarea>
                        </div>
                        <div class="knowledge-form-group">
                            <label>เนื้อหา</label>
                            <textarea id="knowledgeContent" rows="10" required></textarea>
                        </div>
                        <div class="knowledge-form-group">
                            <label>หมวดหมู่</label>
                            <select id="knowledgeCategory" required>
                                <option value="การตอบแชท">การตอบแชท</option>
                                <option value="การจัดการปัญหา">การจัดการปัญหา</option>
                                <option value="เทคนิค">เทคนิค</option>
                                <option value="อื่นๆ">อื่นๆ</option>
                            </select>
                        </div>
                        <div class="knowledge-form-group">
                            <label>แท็ก (คั่นด้วยเครื่องหมายจุลภาค)</label>
                            <input type="text" id="knowledgeTags" placeholder="เช่น: การตอบแชท, customer service">
                        </div>
                        <div class="form-actions">
                            <button type="button" class="action-btn secondary" onclick="knowledgeBaseManager.closeAddModal()">ยกเลิก</button>
                            <button type="submit" class="action-btn primary">บันทึก</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        const form = document.getElementById('knowledgeAddForm');
        if (form) {
            form.addEventListener('submit', (e) => this.handleSubmit(e));
        }

        return modal;
    }

    closeAddModal() {
        const modal = document.getElementById('knowledgeAddModal');
        if (modal) {
            modal.classList.remove('active');
        }
    }

    editArticle(id) {
        const article = this.articles.find(a => a.id === id);
        if (!article) return;

        const modal = document.getElementById('knowledgeAddModal') || this.createAddModal();
        const form = document.getElementById('knowledgeAddForm');
        const title = document.getElementById('knowledgeModalTitle');

        if (form && title) {
            document.getElementById('knowledgeTitle').value = article.title;
            document.getElementById('knowledgeDescription').value = article.description;
            document.getElementById('knowledgeContent').value = article.content;
            document.getElementById('knowledgeCategory').value = article.category;
            document.getElementById('knowledgeTags').value = article.tags.join(', ');
            form.dataset.editId = id;
            title.textContent = 'แก้ไขบทความ';
        }

        modal.classList.add('active');
    }

    handleSubmit(e) {
        e.preventDefault();
        const form = e.target;
        const title = document.getElementById('knowledgeTitle').value;
        const description = document.getElementById('knowledgeDescription').value;
        const content = document.getElementById('knowledgeContent').value;
        const category = document.getElementById('knowledgeCategory').value;
        const tags = document.getElementById('knowledgeTags').value
            .split(',')
            .map(t => t.trim())
            .filter(t => t);

        const editId = form.dataset.editId;

        if (editId) {
            // Update existing
            const index = this.articles.findIndex(a => a.id === parseInt(editId));
            if (index !== -1) {
                this.articles[index] = {
                    ...this.articles[index],
                    title,
                    description,
                    content,
                    category,
                    tags
                };
            }
        } else {
            // Add new
            const newId = Math.max(...this.articles.map(a => a.id), 0) + 1;
            this.articles.push({
                id: newId,
                title,
                description,
                content,
                category,
                tags,
                views: 0,
                helpful: 0,
                createdAt: new Date().toISOString()
            });
        }

        this.saveArticles();
        this.renderKnowledgeBase();
        this.closeAddModal();

        if (window.showNotification) {
            showNotification(editId ? 'แก้ไขบทความสำเร็จ' : 'เพิ่มบทความสำเร็จ', 'success');
        }
    }

    openKnowledgeBase() {
        // Navigate to knowledge base page or open modal
        window.location.href = "knowledge-base.html";
    }
}

// Initialize
let knowledgeBaseManager;
document.addEventListener('DOMContentLoaded', () => {
    knowledgeBaseManager = new KnowledgeBaseManager();
});

