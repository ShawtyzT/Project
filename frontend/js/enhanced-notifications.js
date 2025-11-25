// Enhanced Notifications System - แสดงแหล่งที่มาชัดเจน
// ปรับปรุงระบบ notification ให้แสดง channel และข้อมูลแหล่งที่มาชัดเจนขึ้น

class EnhancedNotifications {
    constructor() {
        this.channels = {
            'facebook': { name: 'Facebook Messenger', icon: 'fab fa-facebook-messenger', color: '#1877f2', bgColor: 'rgba(24, 119, 242, 0.1)' },
            'line': { name: 'LINE Official', icon: 'fab fa-line', color: '#00c300', bgColor: 'rgba(0, 195, 0, 0.1)' },
            'whatsapp': { name: 'WhatsApp', icon: 'fab fa-whatsapp', color: '#25d366', bgColor: 'rgba(37, 211, 102, 0.1)' },
            'website': { name: 'Website Chat', icon: 'fas fa-globe', color: '#4a90e2', bgColor: 'rgba(74, 144, 226, 0.1)' },
            'system': { name: 'System', icon: 'fas fa-cog', color: '#8b5cf6', bgColor: 'rgba(139, 92, 246, 0.1)' },
            'admin-note': { name: 'Admin Note', icon: 'fas fa-sticky-note', color: '#ffa502', bgColor: 'rgba(255, 165, 2, 0.1)' }
        };
        this.activeFilter = 'all';
        this.init();
    }

    init() {
        this.enhanceNotificationDropdown();
        this.addChannelFilters();
        this.updateChannelStats();
    }

    enhanceNotificationDropdown() {
        const dropdown = document.getElementById('notificationDropdown');
        if (!dropdown) return;

        // Prevent body scroll when dropdown is open
        const originalToggle = window.toggleNotificationDropdown;
        if (originalToggle) {
            window.toggleNotificationDropdown = function() {
                const dropdown = document.getElementById('notificationDropdown');
                const isOpen = dropdown?.classList.contains('show');
                
                if (isOpen) {
                    document.body.style.overflow = '';
                } else {
                    document.body.style.overflow = 'hidden';
                }
                
                originalToggle();
            };
        }

        // Enhance header with channel stats
        const header = dropdown.querySelector('.notification-dropdown-header');
        if (header && !header.querySelector('#notificationFilters')) {
            // Wrap existing header content
            const existingContent = Array.from(header.children);
            const wrapper = document.createElement('div');
            wrapper.style.display = 'flex';
            wrapper.style.justifyContent = 'space-between';
            wrapper.style.alignItems = 'center';
            wrapper.style.width = '100%';
            
            existingContent.forEach(child => {
                if (!child.id || child.id !== 'notificationFilters') {
                    wrapper.appendChild(child);
                }
            });
            
            // Clear header and add wrapper
            header.innerHTML = '';
            header.appendChild(wrapper);
            
            // Add filter buttons
            const filterContainer = document.createElement('div');
            filterContainer.className = 'notification-filters';
            filterContainer.id = 'notificationFilters';
            header.appendChild(filterContainer);
        }

        // Enhance notification list
        const originalLoad = window.loadNotificationDropdown;
        if (originalLoad) {
            window.loadNotificationDropdown = () => {
                originalLoad();
                this.enhanceNotificationItems();
                this.updateChannelStats();
            };
        }
    }

    addChannelFilters() {
        const header = document.getElementById('notificationDropdown')?.querySelector('.notification-dropdown-header');
        if (!header) return;

        const filtersContainer = header.querySelector('#notificationFilters');
        if (!filtersContainer) return;

        filtersContainer.innerHTML = `
            <div class="notification-filter-buttons">
                <button class="notification-filter-btn active" data-filter="all" onclick="window.enhancedNotifications?.filterByChannel('all')">
                    <i class="fas fa-list"></i>
                    <span>ทั้งหมด</span>
                    <span class="filter-count" id="filterCountAll">0</span>
                </button>
                <button class="notification-filter-btn" data-filter="facebook" onclick="window.enhancedNotifications?.filterByChannel('facebook')">
                    <i class="fab fa-facebook-messenger"></i>
                    <span>Facebook</span>
                    <span class="filter-count" id="filterCountFacebook">0</span>
                </button>
                <button class="notification-filter-btn" data-filter="line" onclick="window.enhancedNotifications?.filterByChannel('line')">
                    <i class="fab fa-line"></i>
                    <span>LINE</span>
                    <span class="filter-count" id="filterCountLine">0</span>
                </button>
                <button class="notification-filter-btn" data-filter="whatsapp" onclick="window.enhancedNotifications?.filterByChannel('whatsapp')">
                    <i class="fab fa-whatsapp"></i>
                    <span>WhatsApp</span>
                    <span class="filter-count" id="filterCountWhatsapp">0</span>
                </button>
                <button class="notification-filter-btn" data-filter="website" onclick="window.enhancedNotifications?.filterByChannel('website')">
                    <i class="fas fa-globe"></i>
                    <span>Website</span>
                    <span class="filter-count" id="filterCountWebsite">0</span>
                </button>
            </div>
        `;
    }

    filterByChannel(channel) {
        this.activeFilter = channel;
        
        // Update active button
        document.querySelectorAll('.notification-filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === channel);
        });

        // Filter notifications
        const list = document.getElementById('notificationList');
        if (!list) return;

        const items = list.querySelectorAll('.notification-item');
        items.forEach(item => {
            const itemChannel = item.dataset.channel || 'all';
            if (channel === 'all' || itemChannel === channel) {
                item.style.display = 'flex';
                item.classList.add('stagger-item');
            } else {
                item.style.display = 'none';
            }
        });

        // Update empty state
        const visibleItems = Array.from(items).filter(item => item.style.display !== 'none');
        const emptyState = list.querySelector('.notification-empty');
        
        if (visibleItems.length === 0 && emptyState) {
            emptyState.style.display = 'flex';
            emptyState.innerHTML = `
                <i class="fas fa-inbox"></i>
                <p>ไม่มีการแจ้งเตือนจาก${channel === 'all' ? '' : ' ' + this.getChannelName(channel)}</p>
            `;
        } else if (emptyState) {
            emptyState.style.display = 'none';
        }
    }

    getChannelName(channel) {
        return this.channels[channel]?.name || channel;
    }

    enhanceNotificationItems() {
        const items = document.querySelectorAll('.notification-item');
        items.forEach(item => {
            // Get channel from notification data
            const notificationId = item.onclick?.toString().match(/notification\.id === (\d+)/)?.[1];
            // Try to find channel from existing badge
            const channelBadge = item.querySelector('.notification-channel-badge');
            let channel = 'all';
            
            if (channelBadge) {
                const channelText = channelBadge.textContent.toLowerCase();
                if (channelText.includes('facebook')) channel = 'facebook';
                else if (channelText.includes('line')) channel = 'line';
                else if (channelText.includes('whatsapp')) channel = 'whatsapp';
                else if (channelText.includes('website')) channel = 'website';
            }

            // Check notification type
            if (item.querySelector('.fa-sticky-note')) channel = 'admin-note';
            if (item.querySelector('.fa-exclamation-circle')) channel = 'system';

            item.dataset.channel = channel;

            // Enhance channel badge
            if (channelBadge && channel !== 'all' && this.channels[channel]) {
                const channelInfo = this.channels[channel];
                channelBadge.style.background = channelInfo.bgColor;
                channelBadge.style.border = `1px solid ${channelInfo.color}`;
                channelBadge.style.color = channelInfo.color;
                
                // Add icon if not exists
                if (!channelBadge.querySelector('i')) {
                    channelBadge.insertAdjacentHTML('afterbegin', `<i class="${channelInfo.icon}"></i> `);
                }
            }

            // Add channel indicator on left border
            if (channel !== 'all' && this.channels[channel]) {
                item.style.borderLeft = `3px solid ${this.channels[channel].color}`;
            }
        });

        // Apply current filter
        this.filterByChannel(this.activeFilter);
    }

    updateChannelStats() {
        if (!window.notifications) return;

        const stats = {
            all: 0,
            facebook: 0,
            line: 0,
            whatsapp: 0,
            website: 0,
            system: 0,
            'admin-note': 0
        };

        window.notifications.forEach(notif => {
            stats.all++;
            if (notif.channel) {
                stats[notif.channel] = (stats[notif.channel] || 0) + 1;
            } else if (notif.type === 'system') {
                stats.system++;
            } else if (notif.type === 'admin-note') {
                stats['admin-note']++;
            }
        });

        // Update filter counts
        Object.keys(stats).forEach(channel => {
            const countEl = document.getElementById(`filterCount${channel.charAt(0).toUpperCase() + channel.slice(1)}`);
            if (countEl) {
                countEl.textContent = stats[channel] || 0;
                countEl.style.display = stats[channel] > 0 ? 'inline' : 'none';
            }
        });
    }

    getChannelIcon(channel) {
        return this.channels[channel]?.icon || 'fas fa-comment';
    }

    getChannelColor(channel) {
        return this.channels[channel]?.color || '#4a90e2';
    }
}

// Initialize enhanced notifications
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.enhancedNotifications = new EnhancedNotifications();
    });
} else {
    window.enhancedNotifications = new EnhancedNotifications();
}

// Hook into existing notification system
const originalCreateNewChatNotification = window.createNewChatNotification;
if (originalCreateNewChatNotification) {
    window.createNewChatNotification = function() {
        originalCreateNewChatNotification();
        if (window.enhancedNotifications) {
            setTimeout(() => {
                window.enhancedNotifications.updateChannelStats();
                window.enhancedNotifications.enhanceNotificationItems();
            }, 100);
        }
    };
}

const originalLoadNotificationDropdown = window.loadNotificationDropdown;
if (originalLoadNotificationDropdown) {
    window.loadNotificationDropdown = function() {
        originalLoadNotificationDropdown();
        if (window.enhancedNotifications) {
            setTimeout(() => {
                window.enhancedNotifications.enhanceNotificationItems();
                window.enhancedNotifications.updateChannelStats();
            }, 100);
        }
    };
}

