// Auto-Response Configuration UI
// สำหรับจัดการ rules และการตั้งค่าการตอบกลับอัตโนมัติ

class AutoResponseConfig {
    constructor() {
        this.rules = [];
        this.isEnabled = true;
    }

    // โหลด rules จาก API
    async loadRules() {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                console.warn('No token found');
                return;
            }

            const response = await fetch('http://localhost:3000/api/auto-response/rules', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                this.rules = data.rules || [];
                return this.rules;
            }
        } catch (error) {
            console.error('Error loading rules:', error);
        }
        return [];
    }

    // เพิ่ม rule ใหม่
    async addRule(keywords, responses, priority = 3) {
        try {
            const token = localStorage.getItem('token');
            if (!token) return false;

            const response = await fetch('http://localhost:3000/api/auto-response/rules', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    keywords: Array.isArray(keywords) ? keywords : [keywords],
                    responses: Array.isArray(responses) ? responses : [responses],
                    priority: priority
                })
            });

            if (response.ok) {
                await this.loadRules();
                return true;
            }
        } catch (error) {
            console.error('Error adding rule:', error);
        }
        return false;
    }

    // แสดง modal สำหรับจัดการ rules
    showConfigModal() {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.id = 'autoResponseConfigModal';
        modal.innerHTML = `
            <div class="modal-content large">
                <div class="modal-header">
                    <h3>จัดการการตอบกลับอัตโนมัติ</h3>
                    <button class="close-btn" onclick="this.closest('.modal').remove()">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="auto-response-config">
                        <div class="config-section">
                            <label class="toggle-switch">
                                <input type="checkbox" id="autoResponseEnabled" ${this.isEnabled ? 'checked' : ''}>
                                <span class="toggle-slider"></span>
                                <span class="toggle-label">เปิดใช้งานการตอบกลับอัตโนมัติ</span>
                            </label>
                        </div>
                        <div class="rules-list" id="rulesList">
                            <div class="loading">กำลังโหลด...</div>
                        </div>
                        <div class="config-actions">
                            <button class="action-btn primary" onclick="autoResponseConfig.addNewRule()">
                                <i class="fas fa-plus"></i> เพิ่ม Rule ใหม่
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        this.loadRules().then(() => {
            this.renderRules();
        });

        // Close on outside click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    // Render rules list
    renderRules() {
        const rulesList = document.getElementById('rulesList');
        if (!rulesList) return;

        if (this.rules.length === 0) {
            rulesList.innerHTML = '<div class="empty-state">ยังไม่มี rules</div>';
            return;
        }

        rulesList.innerHTML = this.rules.map((rule, index) => `
            <div class="rule-item">
                <div class="rule-header">
                    <h4>Rule #${index + 1}</h4>
                    <div class="rule-priority">Priority: ${rule.priority}</div>
                </div>
                <div class="rule-keywords">
                    <strong>Keywords:</strong> ${rule.keywords.join(', ')}
                </div>
                <div class="rule-responses">
                    <strong>Responses:</strong>
                    <ul>
                        ${rule.responses.map(r => `<li>${r}</li>`).join('')}
                    </ul>
                </div>
                <div class="rule-actions">
                    <button class="action-btn secondary" onclick="autoResponseConfig.editRule(${index})">
                        <i class="fas fa-edit"></i> แก้ไข
                    </button>
                    <button class="action-btn danger" onclick="autoResponseConfig.deleteRule(${index})">
                        <i class="fas fa-trash"></i> ลบ
                    </button>
                </div>
            </div>
        `).join('');
    }

    // เพิ่ม rule ใหม่
    addNewRule() {
        const keywords = prompt('กรุณาใส่ keywords (คั่นด้วย comma):');
        if (!keywords) return;

        const responses = prompt('กรุณาใส่ responses (คั่นด้วย |):');
        if (!responses) return;

        const priority = parseInt(prompt('Priority (1-3, 1=สูงสุด):') || '3');

        this.addRule(
            keywords.split(',').map(k => k.trim()),
            responses.split('|').map(r => r.trim()),
            priority
        ).then(success => {
            if (success) {
                this.renderRules();
                if (typeof showNotification === 'function') {
                    showNotification('เพิ่ม rule สำเร็จ', 'success');
                }
            }
        });
    }

    // แก้ไข rule
    async editRule(index) {
        const rule = this.rules[index];
        if (!rule) return;

        const newKeywordsInput = prompt('Keywords:', rule.keywords.join(', '));
        if (newKeywordsInput === null) return;

        const newResponsesInput = prompt('Responses (คั่นด้วย |):', rule.responses.join('|'));
        if (newResponsesInput === null) return;

        const newPriorityInput = prompt('Priority (ตัวเลข ยิ่งน้อยยิ่งสำคัญ):', rule.priority);
        const parsedPriority = parseInt(newPriorityInput, 10);

        const keywords = newKeywordsInput
            .split(',')
            .map(k => k.trim())
            .filter(Boolean);
        const responses = newResponsesInput
            .split('|')
            .map(r => r.trim())
            .filter(Boolean);
        const priority = Number.isFinite(parsedPriority) ? parsedPriority : rule.priority;

        if (keywords.length === 0 || responses.length === 0) {
            showNotification?.('กรุณากรอกข้อมูลให้ถูกต้อง', 'error');
            return;
        }

        const token = localStorage.getItem('token');
        if (!token) {
            showNotification?.('ไม่พบโทเคน กรุณาเข้าสู่ระบบใหม่', 'error');
            return;
        }

        try {
            const response = await fetch(`http://localhost:3000/api/auto-response/rules/${index}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ keywords, responses, priority })
            });

            if (!response.ok) {
                const error = await response.json().catch(() => ({}));
                throw new Error(error.error || 'Update failed');
            }

            await this.loadRules();
            this.renderRules();
            showNotification?.('อัปเดต rule สำเร็จ', 'success');
        } catch (error) {
            console.error('Error updating rule:', error);
            showNotification?.('ไม่สามารถอัปเดต rule ได้', 'error');
        }
    }

    // ลบ rule
    async deleteRule(index) {
        if (!confirm('คุณต้องการลบ rule นี้หรือไม่?')) return;

        try {
            const token = localStorage.getItem('token');
            if (!token) return;

            const response = await fetch(`http://localhost:3000/api/auto-response/rules/${index}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                await this.loadRules();
                this.renderRules();
                if (typeof showNotification === 'function') {
                    showNotification('ลบ rule สำเร็จ', 'success');
                }
            }
        } catch (error) {
            console.error('Error deleting rule:', error);
        }
    }
}

// Initialize global instance
const autoResponseConfig = new AutoResponseConfig();
window.autoResponseConfig = autoResponseConfig;

