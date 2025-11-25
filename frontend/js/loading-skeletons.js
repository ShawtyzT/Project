// Modern Loading Skeletons
// สร้าง skeleton screens สำหรับ loading states

class LoadingSkeleton {
    static createChatItemSkeleton() {
        return `
            <div class="skeleton-chat-item">
                <div class="skeleton skeleton-avatar"></div>
                <div class="skeleton-content">
                    <div class="skeleton skeleton-title" style="width: 60%;"></div>
                    <div class="skeleton skeleton-text"></div>
                </div>
            </div>
        `;
    }

    static createMessageSkeleton() {
        return `
            <div class="skeleton-message">
                <div class="skeleton skeleton-avatar" style="width: 32px; height: 32px;"></div>
                <div class="skeleton-message-content">
                    <div class="skeleton skeleton-text" style="width: 80%;"></div>
                    <div class="skeleton skeleton-text" style="width: 60%; margin-top: 0.5rem;"></div>
                </div>
            </div>
        `;
    }

    static createTableSkeleton(rows = 5) {
        let skeleton = '<div class="skeleton-table">';
        for (let i = 0; i < rows; i++) {
            skeleton += `
                <div class="skeleton-table-row">
                    <div class="skeleton skeleton-text" style="width: 20%;"></div>
                    <div class="skeleton skeleton-text" style="width: 30%;"></div>
                    <div class="skeleton skeleton-text" style="width: 15%;"></div>
                    <div class="skeleton skeleton-text" style="width: 15%;"></div>
                    <div class="skeleton skeleton-text" style="width: 20%;"></div>
                </div>
            `;
        }
        skeleton += '</div>';
        return skeleton;
    }

    static createCardSkeleton() {
        return `
            <div class="skeleton-card">
                <div class="skeleton skeleton-title" style="width: 40%;"></div>
                <div class="skeleton skeleton-text" style="margin-top: 1rem;"></div>
                <div class="skeleton skeleton-text" style="width: 80%; margin-top: 0.5rem;"></div>
            </div>
        `;
    }

    static show(container, type = 'chat-list', count = 3) {
        if (!container) return;

        container.innerHTML = '';
        let skeletonHTML = '';

        for (let i = 0; i < count; i++) {
            switch (type) {
                case 'chat-list':
                    skeletonHTML += this.createChatItemSkeleton();
                    break;
                case 'messages':
                    skeletonHTML += this.createMessageSkeleton();
                    break;
                case 'table':
                    skeletonHTML += this.createTableSkeleton(1);
                    break;
                case 'card':
                    skeletonHTML += this.createCardSkeleton();
                    break;
                default:
                    skeletonHTML += this.createChatItemSkeleton();
            }
        }

        container.innerHTML = skeletonHTML;
        container.classList.add('skeleton-container');
    }

    static hide(container) {
        if (!container) return;
        container.classList.remove('skeleton-container');
    }
}

// Add skeleton styles
const skeletonStyles = `
<style>
.skeleton-container {
    animation: fadeIn 0.3s ease;
}

.skeleton-chat-item {
    display: flex;
    gap: 1rem;
    padding: 1rem;
    background: var(--bg-secondary);
    border-radius: 8px;
    margin-bottom: 0.5rem;
}

.skeleton-message {
    display: flex;
    gap: 0.75rem;
    padding: 0.75rem;
    margin-bottom: 0.5rem;
}

.skeleton-message-content {
    flex: 1;
}

.skeleton-table {
    padding: 1rem;
}

.skeleton-table-row {
    display: flex;
    gap: 1rem;
    padding: 1rem 0;
    border-bottom: 1px solid var(--border-color);
}

.skeleton-card {
    background: var(--bg-secondary);
    padding: 1.5rem;
    border-radius: 8px;
    margin-bottom: 1rem;
}

.skeleton-content {
    flex: 1;
}
</style>
`;

document.head.insertAdjacentHTML('beforeend', skeletonStyles);

// Export for use
window.LoadingSkeleton = LoadingSkeleton;

