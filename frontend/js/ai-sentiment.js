// AI Sentiment Analysis - วิเคราะห์อารมณ์ข้อความแบบ Real-time
// ฟีเจอร์ที่เว็บอื่นๆ ไม่ค่อยมี

class SentimentAnalyzer {
    constructor() {
        this.sentimentCache = new Map();
        this.init();
    }

    init() {
        // Listen for new messages
        this.observeMessages();
    }

    analyzeSentiment(text) {
        if (!text || text.trim().length === 0) return null;

        // Check cache first
        if (this.sentimentCache.has(text)) {
            return this.sentimentCache.get(text);
        }

        // Simple sentiment analysis (in real app, use AI API)
        const sentiment = this.performAnalysis(text);
        
        // Cache result
        this.sentimentCache.set(text, sentiment);
        
        return sentiment;
    }

    performAnalysis(text) {
        const lowerText = text.toLowerCase();
        
        // Positive keywords
        const positiveKeywords = [
            'ดี', 'ขอบคุณ', 'ยินดี', 'ดีมาก', 'เยี่ยม', 'สุดยอด', 'ชอบ', 'รัก',
            'ดีครับ', 'ดีค่ะ', 'ขอบคุณมาก', 'ดีใจ', 'พอใจ', 'ดีมาก', 'perfect',
            'great', 'excellent', 'amazing', 'wonderful', 'love', 'like', 'happy'
        ];

        // Negative keywords
        const negativeKeywords = [
            'ไม่ดี', 'แย่', 'ไม่พอใจ', 'ร้องเรียน', 'ปัญหา', 'เสียหาย', 'ผิดพลาด',
            'ไม่ชอบ', 'เกลียด', 'โกรธ', 'ผิดหวัง', 'ไม่ดีเลย', 'แย่มาก',
            'bad', 'terrible', 'awful', 'hate', 'angry', 'disappointed', 'problem',
            'issue', 'error', 'wrong', 'fail'
        ];

        // Neutral/question keywords
        const questionKeywords = [
            'หรือ', 'ไหม', 'อย่างไร', 'อะไร', 'ที่ไหน', 'เมื่อไหร่', 'ทำไม',
            'what', 'how', 'when', 'where', 'why', 'who', '?'
        ];

        let positiveScore = 0;
        let negativeScore = 0;
        let isQuestion = false;

        // Count positive
        positiveKeywords.forEach(keyword => {
            const matches = (lowerText.match(new RegExp(keyword, 'g')) || []).length;
            positiveScore += matches;
        });

        // Count negative
        negativeKeywords.forEach(keyword => {
            const matches = (lowerText.match(new RegExp(keyword, 'g')) || []).length;
            negativeScore += matches;
        });

        // Check if question
        questionKeywords.forEach(keyword => {
            if (lowerText.includes(keyword)) {
                isQuestion = true;
            }
        });

        // Determine sentiment
        let sentiment = 'neutral';
        let score = 0;

        if (positiveScore > negativeScore) {
            sentiment = 'positive';
            score = Math.min((positiveScore / (positiveScore + negativeScore + 1)) * 100, 100);
        } else if (negativeScore > positiveScore) {
            sentiment = 'negative';
            score = Math.min((negativeScore / (positiveScore + negativeScore + 1)) * 100, 100);
        } else if (isQuestion) {
            sentiment = 'question';
            score = 50;
        } else {
            sentiment = 'neutral';
            score = 50;
        }

        return {
            sentiment,
            score: Math.round(score),
            confidence: Math.min((positiveScore + negativeScore) * 10, 100),
            isQuestion
        };
    }

    observeMessages() {
        // Observe chat messages container
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1 && node.classList && node.classList.contains('message')) {
                        this.analyzeMessage(node);
                    }
                });
            });
        });

        // Start observing
        const chatMessages = document.getElementById('chatMessages');
        if (chatMessages) {
            observer.observe(chatMessages, { childList: true });
        }

        // Also analyze existing messages
        if (chatMessages) {
            chatMessages.querySelectorAll('.message').forEach(msg => {
                this.analyzeMessage(msg);
            });
        }
    }

    analyzeMessage(messageElement) {
        const messageText = messageElement.querySelector('.message-text');
        if (!messageText) return;

        const text = messageText.textContent;
        const sentiment = this.analyzeSentiment(text);

        if (!sentiment) return;

        // Don't analyze admin messages
        if (messageElement.classList.contains('admin-message')) return;

        // Add sentiment indicator
        this.addSentimentIndicator(messageElement, sentiment);
    }

    addSentimentIndicator(messageElement, sentiment) {
        // Remove existing indicator
        const existing = messageElement.querySelector('.sentiment-indicator');
        if (existing) existing.remove();

        const indicator = document.createElement('div');
        indicator.className = 'sentiment-indicator';
        indicator.setAttribute('data-sentiment', sentiment.sentiment);
        indicator.setAttribute('title', this.getSentimentLabel(sentiment));

        // Add icon
        const icon = this.getSentimentIcon(sentiment.sentiment);
        indicator.innerHTML = `<i class="${icon}"></i>`;

        // Add to message
        const messageBubble = messageElement.querySelector('.message-bubble');
        if (messageBubble) {
            messageBubble.appendChild(indicator);
        }
    }

    getSentimentIcon(sentiment) {
        const icons = {
            positive: 'fas fa-smile',
            negative: 'fas fa-frown',
            neutral: 'fas fa-meh',
            question: 'fas fa-question-circle'
        };
        return icons[sentiment] || icons.neutral;
    }

    getSentimentLabel(sentiment) {
        const labels = {
            positive: `อารมณ์บวก (${sentiment.score}%)`,
            negative: `อารมณ์ลบ (${sentiment.score}%)`,
            neutral: 'อารมณ์กลาง',
            question: 'คำถาม'
        };
        return labels[sentiment.sentiment] || 'ไม่ทราบ';
    }

}

// Initialize sentiment analyzer
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.sentimentAnalyzer = new SentimentAnalyzer();
    });
} else {
    window.sentimentAnalyzer = new SentimentAnalyzer();
}

