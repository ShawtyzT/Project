// Chart.js Integration for Modern Data Visualization
// ใช้ Chart.js สำหรับแสดงกราฟในหน้า Reports

class ChartManager {
    constructor() {
        this.charts = new Map();
        this.init();
    }

    init() {
        // Load Chart.js from CDN if not already loaded
        if (typeof Chart === 'undefined') {
            this.loadChartJS();
        } else {
            this.initializeCharts();
        }
    }

    loadChartJS() {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js';
        script.onload = () => this.initializeCharts();
        document.head.appendChild(script);
    }

    initializeCharts() {
        // Wait for Chart.js to be available
        if (typeof Chart === 'undefined') {
            setTimeout(() => this.initializeCharts(), 100);
            return;
        }

        // Initialize charts when reports modal opens
        document.addEventListener('DOMContentLoaded', () => {
            this.setupChartListeners();
        });
    }

    setupChartListeners() {
        // Watch for reports modal opening
        const reportsModal = document.getElementById('reportsModal');
        if (reportsModal) {
            const observer = new MutationObserver(() => {
                if (reportsModal.style.display !== 'none' && reportsModal.style.display !== '') {
                    this.createUsageChart();
                }
            });
            observer.observe(reportsModal, { attributes: true, attributeFilter: ['style'] });
        }
    }

    createUsageChart() {
        const chartContainer = document.getElementById('usageChart');
        if (!chartContainer) return;

        // Destroy existing chart if any
        if (this.charts.has('usageChart')) {
            this.charts.get('usageChart').destroy();
        }

        // Clear container
        chartContainer.innerHTML = '<canvas id="usageChartCanvas"></canvas>';

        const canvas = document.getElementById('usageChartCanvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');

        // Sample data - ในระบบจริงจะดึงจาก API
        const data = {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [
                {
                    label: 'Chats',
                    data: [12, 19, 15, 25, 22, 18, 24],
                    borderColor: 'rgb(74, 144, 226)',
                    backgroundColor: 'rgba(74, 144, 226, 0.1)',
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'AI Responses',
                    data: [8, 15, 12, 20, 18, 14, 19],
                    borderColor: 'rgb(139, 92, 246)',
                    backgroundColor: 'rgba(139, 92, 246, 0.1)',
                    tension: 0.4,
                    fill: true
                }
            ]
        };

        const chart = new Chart(ctx, {
            type: 'line',
            data: data,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            color: 'var(--text-primary)',
                            usePointStyle: true,
                            padding: 15
                        }
                    },
                    tooltip: {
                        backgroundColor: 'var(--bg-secondary)',
                        titleColor: 'var(--text-primary)',
                        bodyColor: 'var(--text-secondary)',
                        borderColor: 'var(--border-color)',
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 8
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: 'var(--text-secondary)'
                        },
                        grid: {
                            color: 'var(--border-color)'
                        }
                    },
                    x: {
                        ticks: {
                            color: 'var(--text-secondary)'
                        },
                        grid: {
                            color: 'var(--border-color)'
                        }
                    }
                },
                animation: {
                    duration: 1000,
                    easing: 'easeInOutQuart'
                }
            }
        });

        this.charts.set('usageChart', chart);
    }

    createPieChart(containerId, data) {
        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = '<canvas></canvas>';
        const canvas = container.querySelector('canvas');
        const ctx = canvas.getContext('2d');

        const chart = new Chart(ctx, {
            type: 'doughnut',
            data: data,
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: 'var(--text-primary)'
                        }
                    }
                }
            }
        });

        this.charts.set(containerId, chart);
    }

    destroyChart(chartId) {
        if (this.charts.has(chartId)) {
            this.charts.get(chartId).destroy();
            this.charts.delete(chartId);
        }
    }

    destroyAll() {
        this.charts.forEach(chart => chart.destroy());
        this.charts.clear();
    }
}

// Initialize chart manager
window.chartManager = new ChartManager();

