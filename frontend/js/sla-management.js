// SLA Management System
class SLAManager {
    constructor() {
        this.slaRules = this.loadSLARules();
        this.activeSLAs = new Map(); // chatId -> SLA data
        this.init();
    }

    init() {
        this.startMonitoring();
        this.loadSLADashboard();
    }

    loadSLARules() {
        const saved = localStorage.getItem('slaRules');
        if (saved) {
            return JSON.parse(saved);
        }
        // Default SLA rules
        return [
            {
                id: 1,
                name: 'แชทใหม่',
                priority: 'high',
                firstResponseTime: 5, // minutes
                resolutionTime: 60, // minutes
                enabled: true
            },
            {
                id: 2,
                name: 'แชทปกติ',
                priority: 'medium',
                firstResponseTime: 15,
                resolutionTime: 120,
                enabled: true
            },
            {
                id: 3,
                name: 'แชททั่วไป',
                priority: 'low',
                firstResponseTime: 30,
                resolutionTime: 240,
                enabled: true
            }
        ];
    }

    saveSLARules() {
        localStorage.setItem('slaRules', JSON.stringify(this.slaRules));
    }

    startMonitoring() {
        // Update SLA timers every second
        setInterval(() => {
            this.updateAllSLAs();
        }, 1000);
    }

    createSLA(chatId, chatData) {
        const rule = this.getSLARuleForChat(chatData);
        if (!rule || !rule.enabled) return null;

        const now = new Date();
        const sla = {
            chatId,
            ruleId: rule.id,
            ruleName: rule.name,
            priority: rule.priority,
            createdAt: now,
            firstResponseDeadline: new Date(now.getTime() + rule.firstResponseTime * 60000),
            resolutionDeadline: new Date(now.getTime() + rule.resolutionTime * 60000),
            firstResponseTime: rule.firstResponseTime,
            resolutionTime: rule.resolutionTime,
            firstResponseMet: false,
            resolutionMet: false,
            status: 'active'
        };

        this.activeSLAs.set(chatId, sla);
        this.saveActiveSLAs();
        return sla;
    }

    getSLARuleForChat(chatData) {
        // Determine which SLA rule applies based on chat data
        if (chatData.priority === 'high' || chatData.status === 'new') {
            return this.slaRules.find(r => r.priority === 'high' && r.enabled);
        } else if (chatData.priority === 'medium') {
            return this.slaRules.find(r => r.priority === 'medium' && r.enabled);
        } else {
            return this.slaRules.find(r => r.priority === 'low' && r.enabled);
        }
    }

    updateSLA(chatId, updates) {
        const sla = this.activeSLAs.get(chatId);
        if (!sla) return;

        Object.assign(sla, updates);
        this.saveActiveSLAs();
    }

    markFirstResponse(chatId) {
        const sla = this.activeSLAs.get(chatId);
        if (!sla) return;

        const now = new Date();
        const responseTime = Math.floor((now - sla.createdAt) / 1000 / 60); // minutes
        sla.firstResponseMet = true;
        sla.firstResponseTime = responseTime;
        sla.firstResponseDeadline = null;

        this.updateSLA(chatId, sla);
        this.checkSLAStatus(chatId);
    }

    markResolved(chatId) {
        const sla = this.activeSLAs.get(chatId);
        if (!sla) return;

        const now = new Date();
        const resolutionTime = Math.floor((now - sla.createdAt) / 1000 / 60); // minutes
        sla.resolutionMet = true;
        sla.resolutionTime = resolutionTime;
        sla.status = 'resolved';

        this.updateSLA(chatId, sla);
    }

    getSLAStatus(chatId) {
        const sla = this.activeSLAs.get(chatId);
        if (!sla) return null;

        const now = new Date();
        let status = 'ok';
        let timeRemaining = null;
        let timeElapsed = null;

        // Check first response deadline
        if (!sla.firstResponseMet && sla.firstResponseDeadline) {
            timeRemaining = Math.max(0, Math.floor((sla.firstResponseDeadline - now) / 1000 / 60));
            timeElapsed = Math.floor((now - sla.createdAt) / 1000 / 60);
            
            if (timeRemaining === 0) {
                status = 'danger';
            } else if (timeRemaining <= sla.firstResponseTime * 0.3) {
                status = 'warning';
            }
        }

        // Check resolution deadline
        if (!sla.resolutionMet && sla.resolutionDeadline) {
            const resolutionRemaining = Math.max(0, Math.floor((sla.resolutionDeadline - now) / 1000 / 60));
            if (resolutionRemaining === 0) {
                status = 'danger';
            } else if (resolutionRemaining <= sla.resolutionTime * 0.3 && status !== 'danger') {
                status = 'warning';
            }
        }

        return {
            status,
            timeRemaining,
            timeElapsed,
            sla
        };
    }

    updateAllSLAs() {
        this.activeSLAs.forEach((sla, chatId) => {
            if (sla.status === 'active') {
                this.checkSLAStatus(chatId);
            }
        });
    }

    checkSLAStatus(chatId) {
        const status = this.getSLAStatus(chatId);
        if (!status) return;

        // Update UI if chat item exists
        const chatItem = document.querySelector(`[data-chat-id="${chatId}"]`);
        if (chatItem) {
            this.updateChatItemSLA(chatItem, status);
        }

        // Show alert if SLA is in danger
        if (status.status === 'danger') {
            this.showSLAAlert(chatId, status);
        }
    }

    updateChatItemSLA(chatItem, status) {
        let indicator = chatItem.querySelector('.sla-indicator');
        if (!indicator) {
            indicator = document.createElement('div');
            indicator.className = 'sla-indicator';
            chatItem.appendChild(indicator);
        }

        indicator.className = `sla-indicator sla-${status.status}`;
        
        if (status.timeRemaining !== null) {
            const minutes = status.timeRemaining;
            const hours = Math.floor(minutes / 60);
            const mins = minutes % 60;
            const timeStr = hours > 0 ? `${hours}ชม. ${mins}นาที` : `${mins}นาที`;
            
            indicator.innerHTML = `
                <div class="sla-timer">
                    <i class="fas fa-clock sla-timer-icon"></i>
                    <span class="sla-time">${timeStr}</span>
                </div>
            `;
        } else if (status.timeElapsed !== null) {
            const minutes = status.timeElapsed;
            const hours = Math.floor(minutes / 60);
            const mins = minutes % 60;
            const timeStr = hours > 0 ? `${hours}ชม. ${mins}นาที` : `${mins}นาที`;
            
            indicator.innerHTML = `
                <div class="sla-timer">
                    <i class="fas fa-exclamation-triangle sla-timer-icon"></i>
                    <span class="sla-time">เกิน ${timeStr}</span>
                </div>
            `;
        }
    }

    showSLAAlert(chatId, status) {
        // Check if alert already shown
        if (document.querySelector(`[data-sla-alert="${chatId}"]`)) return;

        const sla = status.sla;
        const alert = document.createElement('div');
        alert.className = 'sla-alert-banner';
        alert.dataset.slaAlert = chatId;
        alert.innerHTML = `
            <i class="fas fa-exclamation-circle sla-alert-icon"></i>
            <div class="sla-alert-content">
                <div class="sla-alert-title">SLA เกินกำหนด: ${sla.ruleName}</div>
                <div class="sla-alert-message">แชท #${chatId} ต้องได้รับการตอบกลับภายใน ${sla.firstResponseTime} นาที</div>
            </div>
            <button class="sla-alert-action" onclick="slaManager.viewChat(${chatId})">
                ดูแชท
            </button>
        `;

        // Insert at top of content area
        const contentArea = document.querySelector('.main-content-area, .inbox-content, .dashboard-welcome');
        if (contentArea) {
            contentArea.insertBefore(alert, contentArea.firstChild);
        }

        // Auto remove after 10 seconds
        setTimeout(() => {
            alert.remove();
        }, 10000);
    }

    viewChat(chatId) {
        window.location.href = `chat.html?id=${chatId}`;
    }

    saveActiveSLAs() {
        const data = Array.from(this.activeSLAs.entries()).map(([chatId, sla]) => ({
            chatId,
            ...sla,
            createdAt: sla.createdAt.toISOString(),
            firstResponseDeadline: sla.firstResponseDeadline?.toISOString(),
            resolutionDeadline: sla.resolutionDeadline?.toISOString()
        }));
        localStorage.setItem('activeSLAs', JSON.stringify(data));
    }

    loadActiveSLAs() {
        const saved = localStorage.getItem('activeSLAs');
        if (saved) {
            const data = JSON.parse(saved);
            data.forEach(item => {
                const sla = {
                    ...item,
                    createdAt: new Date(item.createdAt),
                    firstResponseDeadline: item.firstResponseDeadline ? new Date(item.firstResponseDeadline) : null,
                    resolutionDeadline: item.resolutionDeadline ? new Date(item.resolutionDeadline) : null
                };
                this.activeSLAs.set(item.chatId, sla);
            });
        }
    }

    loadSLADashboard() {
        // Calculate SLA statistics
        const stats = {
            total: this.activeSLAs.size,
            onTime: 0,
            warning: 0,
            overdue: 0
        };

        this.activeSLAs.forEach((sla, chatId) => {
            const status = this.getSLAStatus(chatId);
            if (status) {
                if (status.status === 'ok') stats.onTime++;
                else if (status.status === 'warning') stats.warning++;
                else if (status.status === 'danger') stats.overdue++;
            }
        });

        // Update dashboard if exists
        const dashboard = document.getElementById('slaDashboard');
        if (dashboard) {
            dashboard.innerHTML = this.renderSLADashboard(stats);
        }
    }

    renderSLADashboard(stats) {
        const total = stats.total || 1;
        const onTimePercent = Math.round((stats.onTime / total) * 100);
        
        return `
            <div class="sla-dashboard">
                <div class="sla-stat-card">
                    <div class="sla-stat-header">
                        <span class="sla-stat-title">ตรงเวลา</span>
                        <div class="sla-stat-icon ok">
                            <i class="fas fa-check-circle"></i>
                        </div>
                    </div>
                    <div class="sla-stat-value">${stats.onTime}</div>
                    <div class="sla-stat-change positive">
                        <i class="fas fa-arrow-up"></i>
                        <span>${onTimePercent}%</span>
                    </div>
                </div>
                <div class="sla-stat-card">
                    <div class="sla-stat-header">
                        <span class="sla-stat-title">ใกล้เกินกำหนด</span>
                        <div class="sla-stat-icon warning">
                            <i class="fas fa-exclamation-triangle"></i>
                        </div>
                    </div>
                    <div class="sla-stat-value">${stats.warning}</div>
                </div>
                <div class="sla-stat-card">
                    <div class="sla-stat-header">
                        <span class="sla-stat-title">เกินกำหนด</span>
                        <div class="sla-stat-icon danger">
                            <i class="fas fa-times-circle"></i>
                        </div>
                    </div>
                    <div class="sla-stat-value">${stats.overdue}</div>
                    <div class="sla-stat-change negative">
                        <i class="fas fa-arrow-down"></i>
                        <span>${Math.round((stats.overdue / total) * 100)}%</span>
                    </div>
                </div>
            </div>
        `;
    }

    // API methods for managing SLA rules
    addSLARule(rule) {
        const newId = Math.max(...this.slaRules.map(r => r.id), 0) + 1;
        this.slaRules.push({ ...rule, id: newId });
        this.saveSLARules();
    }

    updateSLARule(id, updates) {
        const index = this.slaRules.findIndex(r => r.id === id);
        if (index !== -1) {
            this.slaRules[index] = { ...this.slaRules[index], ...updates };
            this.saveSLARules();
        }
    }

    deleteSLARule(id) {
        this.slaRules = this.slaRules.filter(r => r.id !== id);
        this.saveSLARules();
    }
}

// Initialize
let slaManager;
document.addEventListener('DOMContentLoaded', () => {
    slaManager = new SLAManager();
    slaManager.loadActiveSLAs();
});

