// Credit System - ระบบ Credit และ Usage Tracking
// ฟีเจอร์ที่ OneChat มี

class CreditSystem {
    constructor() {
        this.credits = this.loadCredits();
        this.usageHistory = this.loadUsageHistory();
        this.creditPrices = {
            'gpt-4o': 1,
            'gpt-4-turbo': 1,
            'claude-3-5-sonnet': 1,
            'claude-3-opus': 2,
            'gemini-pro': 1,
            'gemini-ultra': 2,
            'llama-3-70b': 0.5,
            'mistral-large': 0.5,
            'dalle-3': 2,
            'midjourney': 2,
            'stable-diffusion-3': 1,
            'flux': 1.5,
            'imagen-3': 1.5
        };
        this.init();
    }

    init() {
        this.createCreditDisplay();
        this.updateCreditDisplay();
        this.createUsageModal();
    }

    createCreditDisplay() {
        // Add credit display to header
        const headerRight = document.querySelector('.header-right');
        if (!headerRight) return;

        const creditDisplay = document.createElement('div');
        creditDisplay.className = 'credit-display';
        creditDisplay.id = 'creditDisplay';
        creditDisplay.innerHTML = `
            <div class="credit-info" onclick="window.CreditSystem?.toggleUsageModal()">
                <i class="fas fa-coins"></i>
                <span class="credit-amount" id="creditAmount">${this.credits}</span>
                <span class="credit-label">Credits</span>
            </div>
            <button class="buy-credits-btn" onclick="window.CreditSystem?.showBuyCreditsModal()">
                <i class="fas fa-plus"></i>
                Buy
            </button>
        `;

        // Insert before notification icon
        const notificationIcon = document.getElementById('notificationIcon');
        if (notificationIcon && notificationIcon.parentElement) {
            notificationIcon.parentElement.insertBefore(creditDisplay, notificationIcon);
        } else {
            headerRight.appendChild(creditDisplay);
        }
    }

    updateCreditDisplay() {
        const creditAmount = document.getElementById('creditAmount');
        if (creditAmount) {
            creditAmount.textContent = this.credits.toFixed(1);
            
            // Add warning if credits are low
            if (this.credits < 5) {
                creditAmount.style.color = '#ff4757';
            } else if (this.credits < 20) {
                creditAmount.style.color = '#ffa502';
            } else {
                creditAmount.style.color = '#2ed573';
            }
        }
    }

    deductCredits(amount, service = 'unknown') {
        if (this.credits < amount) {
            if (typeof showNotification === 'function') {
                showNotification('Credits ไม่พอ กรุณาซื้อเพิ่ม', 'error');
            }
            return false;
        }

        this.credits -= amount;
        this.saveCredits();
        this.updateCreditDisplay();

        // Record usage
        this.recordUsage(amount, service);

        return true;
    }

    addCredits(amount, source = 'purchase') {
        this.credits += amount;
        this.saveCredits();
        this.updateCreditDisplay();

        // Record transaction
        this.recordTransaction(amount, source);

        if (typeof showNotification === 'function') {
            showNotification(`ได้รับ ${amount} credits`, 'success');
        }
    }

    recordUsage(amount, service) {
        const usage = {
            id: Date.now().toString(),
            amount: amount,
            service: service,
            timestamp: new Date().toISOString(),
            type: 'usage'
        };

        this.usageHistory.unshift(usage);
        this.saveUsageHistory();
    }

    recordTransaction(amount, source) {
        const transaction = {
            id: Date.now().toString(),
            amount: amount,
            source: source,
            timestamp: new Date().toISOString(),
            type: 'transaction'
        };

        this.usageHistory.unshift(transaction);
        this.saveUsageHistory();
    }

    createUsageModal() {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.id = 'creditUsageModal';
        modal.innerHTML = `
            <div class="modal-content large">
                <div class="modal-header">
                    <div class="modal-header-left">
                        <i class="fas fa-chart-line modal-header-icon"></i>
                        <h3>Credit Usage & History</h3>
                    </div>
                    <button class="close-btn" onclick="window.CreditSystem?.toggleUsageModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="credit-stats">
                        <div class="stat-card">
                            <div class="stat-icon" style="background: rgba(46, 213, 115, 0.2); color: #2ed573;">
                                <i class="fas fa-coins"></i>
                            </div>
                            <div class="stat-info">
                                <div class="stat-label">Current Credits</div>
                                <div class="stat-value" id="currentCreditsStat">${this.credits}</div>
                            </div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-icon" style="background: rgba(255, 71, 87, 0.2); color: #ff4757;">
                                <i class="fas fa-arrow-down"></i>
                            </div>
                            <div class="stat-info">
                                <div class="stat-label">Used Today</div>
                                <div class="stat-value" id="usedTodayStat">0</div>
                            </div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-icon" style="background: rgba(74, 144, 226, 0.2); color: #4a90e2;">
                                <i class="fas fa-calendar-week"></i>
                            </div>
                            <div class="stat-info">
                                <div class="stat-label">Used This Week</div>
                                <div class="stat-value" id="usedWeekStat">0</div>
                            </div>
                        </div>
                    </div>

                    <div class="usage-history">
                        <h4>Usage History</h4>
                        <div class="history-list" id="usageHistoryList">
                            ${this.renderUsageHistory()}
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        this.updateUsageStats();
    }

    renderUsageHistory() {
        if (this.usageHistory.length === 0) {
            return '<p class="empty-state">No usage history yet</p>';
        }

        return this.usageHistory.slice(0, 50).map(item => {
            const date = new Date(item.timestamp);
            const isUsage = item.type === 'usage';
            
            return `
                <div class="history-item ${item.type}">
                    <div class="history-icon" style="background: ${isUsage ? 'rgba(255, 71, 87, 0.2)' : 'rgba(46, 213, 115, 0.2)'}; 
                                                    color: ${isUsage ? '#ff4757' : '#2ed573'};">
                        <i class="fas fa-${isUsage ? 'minus' : 'plus'}"></i>
                    </div>
                    <div class="history-info">
                        <div class="history-service">${item.service || item.source}</div>
                        <div class="history-date">${date.toLocaleString('th-TH')}</div>
                    </div>
                    <div class="history-amount ${isUsage ? 'negative' : 'positive'}">
                        ${isUsage ? '-' : '+'}${item.amount} credits
                    </div>
                </div>
            `;
        }).join('');
    }

    updateUsageStats() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);

        const usedToday = this.usageHistory
            .filter(item => item.type === 'usage' && new Date(item.timestamp) >= today)
            .reduce((sum, item) => sum + item.amount, 0);

        const usedWeek = this.usageHistory
            .filter(item => item.type === 'usage' && new Date(item.timestamp) >= weekAgo)
            .reduce((sum, item) => sum + item.amount, 0);

        const currentCreditsStat = document.getElementById('currentCreditsStat');
        const usedTodayStat = document.getElementById('usedTodayStat');
        const usedWeekStat = document.getElementById('usedWeekStat');

        if (currentCreditsStat) currentCreditsStat.textContent = this.credits.toFixed(1);
        if (usedTodayStat) usedTodayStat.textContent = usedToday.toFixed(1);
        if (usedWeekStat) usedWeekStat.textContent = usedWeek.toFixed(1);
    }

    toggleUsageModal() {
        const modal = document.getElementById('creditUsageModal');
        if (!modal) return;

        if (modal.style.display === 'flex' || modal.style.display === '') {
            modal.style.display = 'none';
        } else {
            modal.style.display = 'flex';
            this.updateUsageStats();
            const historyList = document.getElementById('usageHistoryList');
            if (historyList) {
                historyList.innerHTML = this.renderUsageHistory();
            }
        }
    }

    showBuyCreditsModal() {
        // Create buy credits modal
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.id = 'buyCreditsModal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <div class="modal-header-left">
                        <i class="fas fa-shopping-cart modal-header-icon"></i>
                        <h3>Buy Credits</h3>
                    </div>
                    <button class="close-btn" onclick="this.closest('.modal').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="credit-packages">
                        <div class="package-card" onclick="window.CreditSystem?.purchasePackage(100, 4.99)">
                            <div class="package-amount">100 Credits</div>
                            <div class="package-price">$4.99</div>
                            <div class="package-per-credit">$0.05 per credit</div>
                        </div>
                        <div class="package-card popular" onclick="window.CreditSystem?.purchasePackage(500, 19.99)">
                            <div class="package-badge">Most Popular</div>
                            <div class="package-amount">500 Credits</div>
                            <div class="package-price">$19.99</div>
                            <div class="package-per-credit">$0.04 per credit</div>
                        </div>
                        <div class="package-card" onclick="window.CreditSystem?.purchasePackage(1000, 34.99)">
                            <div class="package-amount">1000 Credits</div>
                            <div class="package-price">$34.99</div>
                            <div class="package-per-credit">$0.035 per credit</div>
                        </div>
                        <div class="package-card" onclick="window.CreditSystem?.purchasePackage(5000, 149.99)">
                            <div class="package-amount">5000 Credits</div>
                            <div class="package-price">$149.99</div>
                            <div class="package-per-credit">$0.03 per credit</div>
                        </div>
                    </div>
                    <p class="payment-note">Payment will be processed securely through our payment gateway.</p>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        modal.style.display = 'flex';
    }

    purchasePackage(credits, price) {
        // In real app, integrate with payment gateway
        if (typeof showNotification === 'function') {
            showNotification(`กำลังดำเนินการซื้อ ${credits} credits...`, 'info');
        }

        // Simulate payment processing
        setTimeout(() => {
            this.addCredits(credits, 'purchase');
            const modal = document.getElementById('buyCreditsModal');
            if (modal) modal.remove();
        }, 1500);
    }

    loadCredits() {
        const saved = localStorage.getItem('userCredits');
        return saved ? parseFloat(saved) : 100; // Default 100 credits
    }

    saveCredits() {
        localStorage.setItem('userCredits', this.credits.toString());
    }

    loadUsageHistory() {
        const saved = localStorage.getItem('creditUsageHistory');
        return saved ? JSON.parse(saved) : [];
    }

    saveUsageHistory() {
        localStorage.setItem('creditUsageHistory', JSON.stringify(this.usageHistory));
    }

    getCredits() {
        return this.credits;
    }

    canAfford(amount) {
        return this.credits >= amount;
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.CreditSystem = new CreditSystem();
    });
} else {
    window.CreditSystem = new CreditSystem();
}

