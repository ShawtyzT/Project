// Global Error Handler
// This file provides centralized error handling for the application

// Global error handler for unhandled errors
window.addEventListener('error', function(event) {
    console.error('Global error:', event.error);
    
    // Only show notification if it's not a script loading error
    if (event.error && typeof showNotification === 'function') {
        showNotification('เกิดข้อผิดพลาด: ' + (event.error.message || 'Unknown error'), 'error');
    }
});

// Global handler for unhandled promise rejections
window.addEventListener('unhandledrejection', function(event) {
    console.error('Unhandled promise rejection:', event.reason);
    
    if (typeof showNotification === 'function') {
        const errorMessage = event.reason?.message || event.reason || 'เกิดข้อผิดพลาดที่ไม่คาดคิด';
        showNotification('เกิดข้อผิดพลาด: ' + errorMessage, 'error');
    }
    
    // Prevent default browser error handling
    event.preventDefault();
});

// Safe function execution wrapper
function safeExecute(fn, errorMessage = 'เกิดข้อผิดพลาดในการดำเนินการ') {
    try {
        return fn();
    } catch (error) {
        console.error('Safe execute error:', error);
        if (typeof showNotification === 'function') {
            showNotification(errorMessage + ': ' + (error.message || 'Unknown error'), 'error');
        }
        return null;
    }
}

// Async safe execution wrapper
async function safeExecuteAsync(fn, errorMessage = 'เกิดข้อผิดพลาดในการดำเนินการ') {
    try {
        return await fn();
    } catch (error) {
        console.error('Safe execute async error:', error);
        if (typeof showNotification === 'function') {
            showNotification(errorMessage + ': ' + (error.message || 'Unknown error'), 'error');
        }
        return null;
    }
}

// Export functions to global scope
window.safeExecute = safeExecute;
window.safeExecuteAsync = safeExecuteAsync;

// Initialize error handler when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        console.log('Error handler initialized');
    });
} else {
    console.log('Error handler initialized');
}

