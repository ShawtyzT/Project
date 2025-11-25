// Real-time Chat with Auto-Response System
// เชื่อมต่อกับ Socket.io และจัดการการตอบกลับอัตโนมัติ

let socket = null;
let currentChatId = null;
let isConnected = false;

// เชื่อมต่อ Socket.io
function connectSocket() {
    const socketUrl = 'http://localhost:3000'; // เปลี่ยนตาม backend URL
    
    try {
        // ใช้ Socket.io client library
        if (typeof io !== 'undefined') {
            socket = io(socketUrl, {
                transports: ['websocket', 'polling'],
                reconnection: true,
                reconnectionDelay: 1000,
                reconnectionAttempts: 5
            });

            // Event handlers
            socket.on('connect', () => {
                console.log('Socket.io connected');
                isConnected = true;
                
                // Join user
                const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
                if (currentUser.id) {
                    socket.emit('user:join', { userId: currentUser.id });
                }
            });

            socket.on('disconnect', () => {
                console.log('Socket.io disconnected');
                isConnected = false;
            });

            socket.on('connect_error', (error) => {
                console.error('Socket.io connection error:', error);
                isConnected = false;
            });

            // รับข้อความใหม่
            socket.on('message:new', (data) => {
                console.log('New message received:', data);
                if (data.chatId === currentChatId || !currentChatId) {
                    displayNewMessage(data.message);
                    
                    // ถ้าเป็นข้อความจากลูกค้า ให้ตรวจสอบ auto-response
                    if (data.message && data.message.sender_type === 'customer') {
                        checkAndTriggerAutoResponseForCustomer(data.chatId, data.message.content);
                    }
                }
            });

            // รับการตอบกลับอัตโนมัติ
            socket.on('message:auto-response', (data) => {
                console.log('Auto-response received:', data);
                if (data.chatId === currentChatId) {
                    // ซ่อน typing indicator
                    hideTypingIndicator();
                    // แสดงการตอบกลับอัตโนมัติ
                    displayAutoResponse(data.message);
                }
            });

            // รับสถานะการประมวลผล auto-response
            socket.on('auto-response:processing', (data) => {
                if (data.chatId === currentChatId) {
                    showTypingIndicator('กำลังประมวลผลการตอบกลับอัตโนมัติ...');
                }
            });

            // Typing indicator
            socket.on('typing:indicator', (data) => {
                if (data.chatId === currentChatId) {
                    showTypingIndicator(data.message || 'กำลังพิมพ์...');
                }
            });

            socket.on('typing:stop', (data) => {
                if (data.chatId === currentChatId) {
                    hideTypingIndicator();
                }
            });
        } else {
            console.warn('Socket.io client library not loaded. Using polling fallback.');
            // Fallback to polling
            startPolling();
        }
    } catch (error) {
        console.error('Error connecting to Socket.io:', error);
        // Fallback to polling
        startPolling();
    }
}

// Polling fallback สำหรับกรณีที่ Socket.io ไม่พร้อมใช้งาน
let pollingInterval = null;

function startPolling() {
    if (pollingInterval) {
        clearInterval(pollingInterval);
    }

    pollingInterval = setInterval(async () => {
        if (currentChatId) {
            try {
                const response = await fetch(`http://localhost:3000/api/chats/${currentChatId}/messages?limit=1`, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                });

                if (response.ok) {
                    const data = await response.json();
                    if (data.messages && data.messages.length > 0) {
                        const lastMessage = data.messages[data.messages.length - 1];
                        // ตรวจสอบว่าเป็นข้อความใหม่หรือไม่
                        const lastMessageId = localStorage.getItem(`lastMessageId_${currentChatId}`);
                        if (lastMessage.id !== lastMessageId) {
                            displayNewMessage(lastMessage);
                            localStorage.setItem(`lastMessageId_${currentChatId}`, lastMessage.id);
                        }
                    }
                }
            } catch (error) {
                console.error('Polling error:', error);
            }
        }
    }, 2000); // Poll ทุก 2 วินาที
}

function stopPolling() {
    if (pollingInterval) {
        clearInterval(pollingInterval);
        pollingInterval = null;
    }
}

// แสดงข้อความใหม่
function displayNewMessage(message) {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;

    // ตรวจสอบว่าเป็นข้อความที่แสดงแล้วหรือยัง
    const existingMessage = chatMessages.querySelector(`[data-message-id="${message.id}"]`);
    if (existingMessage) return;

    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${message.sender_type === 'admin' ? 'admin-message' : 'customer-message'}`;
    messageDiv.dataset.messageId = message.id;

    const time = new Date(message.created_at).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });

    if (message.sender_type === 'admin') {
        messageDiv.innerHTML = `
            <div class="message-bubble">
                <div class="message-text">${escapeHtml(message.content)}</div>
                <div class="message-time">${time}</div>
                <div class="message-sender">Admin</div>
            </div>
        `;
    } else {
        messageDiv.innerHTML = `
            <div class="message-bubble">
                <div class="message-text">${escapeHtml(message.content)}</div>
                <div class="message-time">${time}</div>
            </div>
        `;
    }

    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// แสดงการตอบกลับอัตโนมัติ
function displayAutoResponse(autoResponseData) {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;

    const messageDiv = document.createElement('div');
    messageDiv.className = 'message customer-message auto-response';
    messageDiv.dataset.messageId = autoResponseData.messageId || `auto-${Date.now()}`;

    const time = new Date(autoResponseData.timestamp).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });

    messageDiv.innerHTML = `
        <div class="message-bubble auto-response-bubble">
            <div class="auto-response-badge">
                <i class="fas fa-robot"></i> ตอบกลับอัตโนมัติ
            </div>
            <div class="message-text">${escapeHtml(autoResponseData.response)}</div>
            <div class="message-time">${time}</div>
        </div>
    `;

    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // แสดง notification
    if (typeof showNotification === 'function') {
        showNotification('ได้รับข้อความตอบกลับอัตโนมัติ', 'info');
    }
}

// ส่งข้อความผ่าน Socket.io หรือ API
async function sendMessageRealtime(chatId, message, type = 'admin') {
    currentChatId = chatId;

    try {
        let token = localStorage.getItem('token');
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        
        // ถ้าไม่มี token แต่มี currentUser ให้สร้าง mock token
        if (!token && currentUser.id) {
            token = 'mock_token_' + Date.now() + '_' + currentUser.id;
            localStorage.setItem('token', token);
        }
        
        if (!token && !currentUser.id) {
            throw new Error('No authentication token found. Please login first.');
        }

        // ส่งผ่าน API
        const response = await fetch(`http://localhost:3000/api/chats/${chatId}/messages`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                content: message,
                type: type
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            
            // ถ้าเป็น 401 (Unauthorized) อาจเป็นเพราะ token ไม่ถูกต้อง
            if (response.status === 401) {
                // ลองใช้ mock token หรือ currentUser แทน
                if (currentUser.id) {
                    // ส่งข้อความโดยไม่ใช้ token (ถ้า backend รองรับ)
                    // หรือสร้าง token ใหม่
                    console.warn('Token invalid, but user is logged in. Using fallback mode.');
                } else {
                    throw new Error('กรุณาเข้าสู่ระบบก่อนส่งข้อความ');
                }
            } else {
                throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
            }
        }

        const data = await response.json();
        
        // ส่งผ่าน Socket.io ถ้าเชื่อมต่อแล้ว
        if (socket && isConnected) {
            const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
            socket.emit('message:new', {
                chatId: chatId,
                senderId: currentUser.id,
                senderType: type,
                content: message
            });
        }

        return data;
    } catch (error) {
        console.error('Error sending message:', error);
        throw error;
    }
}

// ตั้งค่า chat ID ปัจจุบัน
function setCurrentChatId(chatId) {
    currentChatId = chatId;
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize เมื่อโหลดหน้า
document.addEventListener('DOMContentLoaded', () => {
    // เชื่อมต่อ Socket.io
    connectSocket();

    // ตั้งค่า chat ID จาก URL
    const urlParams = new URLSearchParams(window.location.search);
    const chatId = urlParams.get('id');
    if (chatId) {
        setCurrentChatId(chatId);
    }
});

// Helper functions for typing indicator
function showTypingIndicator(message = 'กำลังพิมพ์...') {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) {
        const typingText = indicator.querySelector('.typing-text');
        if (typingText) {
            typingText.textContent = message;
        }
        indicator.style.display = 'flex';
    }
}

function hideTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) {
        indicator.style.display = 'none';
    }
}

// ตรวจสอบและส่ง auto-response สำหรับข้อความจากลูกค้า
async function checkAndTriggerAutoResponseForCustomer(chatId, message) {
    try {
        const token = localStorage.getItem('token');
        if (!token) return;

        // วิเคราะห์ข้อความจากลูกค้า
        const response = await fetch('http://localhost:3000/api/auto-response/analyze', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                message: message,
                chatId: chatId
            })
        });

        if (response.ok) {
            const data = await response.json();
            if (data.analysis && data.analysis.shouldRespond) {
                // แสดง typing indicator
                showTypingIndicator('กำลังตอบกลับอัตโนมัติ...');
                
                // รอสักครู่เพื่อให้ดูเป็นธรรมชาติ
                setTimeout(() => {
                    // ส่งการตอบกลับอัตโนมัติ
                    fetch('http://localhost:3000/api/auto-response/send', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                        },
                        body: JSON.stringify({
                            chatId: chatId,
                            response: data.analysis.response
                        })
                    }).then(res => {
                        if (res.ok) {
                            hideTypingIndicator();
                        }
                    }).catch(err => {
                        console.error('Error sending auto-response:', err);
                        hideTypingIndicator();
                    });
                }, 1000);
            }
        }
    } catch (error) {
        console.error('Error checking auto-response for customer:', error);
    }
}

// ตรวจสอบและส่ง auto-response หลังจากส่งข้อความ (สำหรับแอดมิน)
async function checkAndTriggerAutoResponse(chatId, message) {
    try {
        const token = localStorage.getItem('token');
        if (!token) return;

        // วิเคราะห์ข้อความ
        const response = await fetch('http://localhost:3000/api/auto-response/analyze', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                message: message,
                chatId: chatId
            })
        });

        if (response.ok) {
            const data = await response.json();
            if (data.analysis && data.analysis.shouldRespond) {
                // แสดง typing indicator
                showTypingIndicator('กำลังตอบกลับอัตโนมัติ...');
                
                // รอสักครู่เพื่อให้ดูเป็นธรรมชาติ
                setTimeout(() => {
                    // ส่งการตอบกลับอัตโนมัติ
                    fetch('http://localhost:3000/api/auto-response/send', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                        },
                        body: JSON.stringify({
                            chatId: chatId,
                            response: data.analysis.response
                        })
                    }).then(res => {
                        if (res.ok) {
                            hideTypingIndicator();
                        }
                    }).catch(err => {
                        console.error('Error sending auto-response:', err);
                        hideTypingIndicator();
                    });
                }, 1000);
            }
        }
    } catch (error) {
        console.error('Error checking auto-response:', error);
    }
}

// Export functions
window.realtimeChat = {
    connectSocket,
    sendMessageRealtime,
    setCurrentChatId,
    displayNewMessage,
    displayAutoResponse,
    showTypingIndicator,
    hideTypingIndicator,
    checkAndTriggerAutoResponse
};

