const { query } = require('../utils/database');

// ระบบตอบกลับอัตโนมัติแบบเรียลไทม์
class AutoResponseService {
    constructor() {
        // คำหลักและคำตอบที่กำหนดไว้
        this.responseRules = [
            {
                keywords: ['สวัสดี', 'hello', 'hi', 'หวัดดี'],
                responses: [
                    'สวัสดีครับ ยินดีต้อนรับสู่ One Chat มีอะไรให้ช่วยไหมครับ?',
                    'สวัสดีค่ะ ยินดีให้บริการค่ะ',
                    'สวัสดีครับ มีอะไรให้ช่วยเหลือไหมครับ?'
                ],
                priority: 1
            },
            {
                keywords: ['ราคา', 'price', 'cost', 'เท่าไหร่', 'ราคาเท่าไหร่'],
                responses: [
                    'กรุณาแจ้งรายละเอียดสินค้าหรือบริการที่สนใจครับ ผมจะส่งราคาให้ทันที',
                    'ราคาขึ้นอยู่กับรายละเอียดที่ต้องการครับ กรุณาแจ้งรายละเอียดเพิ่มเติมได้เลย',
                    'สามารถดูราคาได้ที่เว็บไซต์ของเรา หรือแจ้งรายละเอียดที่ต้องการได้เลยครับ'
                ],
                priority: 2
            },
            {
                keywords: ['สั่งซื้อ', 'order', 'ซื้อ', 'buy'],
                responses: [
                    'ขอบคุณที่สนใจสั่งซื้อครับ กรุณาแจ้งรายละเอียดสินค้าและจำนวนที่ต้องการได้เลย',
                    'ยินดีรับคำสั่งซื้อครับ กรุณาแจ้งรายละเอียดสินค้าที่ต้องการได้เลย',
                    'สามารถสั่งซื้อได้เลยครับ กรุณาแจ้งรายละเอียดสินค้าได้เลย'
                ],
                priority: 2
            },
            {
                keywords: ['ขอบคุณ', 'thank', 'thanks', 'ขอบใจ'],
                responses: [
                    'ยินดีให้บริการครับ มีอะไรให้ช่วยเพิ่มเติมไหมครับ?',
                    'ยินดีค่ะ มีอะไรให้ช่วยเพิ่มเติมไหมคะ?',
                    'ไม่เป็นไรครับ ยินดีให้บริการเสมอ'
                ],
                priority: 3
            },
            {
                keywords: ['ลาก่อน', 'bye', 'goodbye', 'บาย'],
                responses: [
                    'ขอบคุณที่ใช้บริการครับ หากมีคำถามเพิ่มเติมสามารถติดต่อได้ตลอดเวลาครับ',
                    'ยินดีให้บริการเสมอครับ หากมีคำถามเพิ่มเติมติดต่อได้เลย',
                    'ขอบคุณที่ใช้บริการค่ะ หากมีคำถามเพิ่มเติมติดต่อได้ตลอดเวลาค่ะ'
                ],
                priority: 3
            },
            {
                keywords: ['ปัญหา', 'problem', 'error', 'ผิดพลาด', 'ไม่ทำงาน'],
                responses: [
                    'ขออภัยในความไม่สะดวกครับ กรุณาแจ้งรายละเอียดปัญหาที่พบได้เลย ผมจะช่วยแก้ไขให้ทันที',
                    'ขออภัยในความไม่สะดวกค่ะ กรุณาแจ้งรายละเอียดปัญหาที่พบได้เลย',
                    'ขออภัยครับ กรุณาแจ้งรายละเอียดปัญหาที่พบได้เลย ผมจะช่วยแก้ไขให้'
                ],
                priority: 1
            },
            {
                keywords: ['ติดต่อ', 'contact', 'โทร', 'เบอร์'],
                responses: [
                    'สามารถติดต่อเราได้ที่เบอร์โทรศัพท์ 02-XXX-XXXX หรืออีเมล support@example.com ครับ',
                    'ติดต่อเราได้ที่เบอร์โทรศัพท์ 02-XXX-XXXX หรืออีเมล support@example.com ค่ะ',
                    'สามารถติดต่อได้ที่เบอร์โทรศัพท์ 02-XXX-XXXX หรืออีเมล support@example.com ครับ'
                ],
                priority: 2
            }
        ];
    }

    // ตรวจสอบคำที่ลูกค้าพิมพ์และหาคำตอบที่เหมาะสม
    async analyzeCustomerMessage(message, chatId) {
        return await this.analyzeAdminMessage(message, chatId);
    }

    // ตรวจสอบคำที่แอดมินพิมพ์และหาคำตอบที่เหมาะสม
    async analyzeAdminMessage(message, chatId) {
        try {
            const lowerMessage = message.toLowerCase();
            let matchedRule = null;
            let highestPriority = 999;

            // หา keyword ที่ตรงกัน
            for (const rule of this.responseRules) {
                const hasKeyword = rule.keywords.some(keyword => 
                    lowerMessage.includes(keyword.toLowerCase())
                );

                if (hasKeyword && rule.priority < highestPriority) {
                    matchedRule = rule;
                    highestPriority = rule.priority;
                }
            }

            // ถ้าเจอ keyword ที่ตรงกัน ให้เลือกคำตอบแบบสุ่ม
            if (matchedRule) {
                const randomResponse = matchedRule.responses[
                    Math.floor(Math.random() * matchedRule.responses.length)
                ];
                
                return {
                    shouldRespond: true,
                    response: randomResponse,
                    matchedKeywords: matchedRule.keywords.filter(k => 
                        lowerMessage.includes(k.toLowerCase())
                    ),
                    rule: matchedRule
                };
            }

            // ถ้าไม่เจอ keyword ให้ใช้ AI response (ถ้ามี)
            return {
                shouldRespond: false,
                response: null,
                matchedKeywords: [],
                rule: null
            };
        } catch (error) {
            console.error('Error analyzing admin message:', error);
            return {
                shouldRespond: false,
                response: null,
                error: error.message
            };
        }
    }

    // ส่งการตอบกลับไปยังลูกค้า
    async sendAutoResponse(chatId, response, customerMessage, adminId = null) {
        try {
            // บันทึกข้อความตอบกลับอัตโนมัติ (เป็นข้อความจาก admin/system)
            const result = await query(
                `INSERT INTO messages (chat_id, sender_id, sender_type, content, message_type, is_auto_response) 
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [chatId, adminId, 'admin', response, 'auto_response', true]
            );

            // อัพเดทสถานะแชท
            await query(
                'UPDATE chats SET status = ?, updated_at = NOW() WHERE id = ?',
                ['active', chatId]
            );

            return {
                success: true,
                messageId: result.insertId,
                response: response,
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            console.error('Error sending auto response:', error);
            throw error;
        }
    }

    // ตรวจสอบและส่งการตอบกลับอัตโนมัติสำหรับข้อความจากลูกค้า
    async processCustomerMessage(chatId, customerMessage, adminId = null) {
        try {
            // วิเคราะห์ข้อความที่ลูกค้าพิมพ์
            const analysis = await this.analyzeCustomerMessage(customerMessage, chatId);

            if (analysis.shouldRespond) {
                // ส่งการตอบกลับอัตโนมัติ
                const autoResponse = await this.sendAutoResponse(
                    chatId,
                    analysis.response,
                    customerMessage,
                    adminId
                );

                return {
                    processed: true,
                    autoResponse: autoResponse,
                    analysis: analysis
                };
            }

            return {
                processed: false,
                reason: 'No matching keywords found'
            };
        } catch (error) {
            console.error('Error processing customer message:', error);
            return {
                processed: false,
                error: error.message
            };
        }
    }

    // ตรวจสอบและส่งการตอบกลับอัตโนมัติ
    async processAdminMessage(chatId, adminMessage, adminId) {
        try {
            // วิเคราะห์ข้อความที่แอดมินพิมพ์
            const analysis = await this.analyzeAdminMessage(adminMessage, chatId);

            if (analysis.shouldRespond) {
                // ส่งการตอบกลับอัตโนมัติ
                const autoResponse = await this.sendAutoResponse(
                    chatId,
                    analysis.response,
                    adminMessage,
                    adminId
                );

                return {
                    processed: true,
                    autoResponse: autoResponse,
                    analysis: analysis
                };
            }

            return {
                processed: false,
                reason: 'No matching keywords found'
            };
        } catch (error) {
            console.error('Error processing admin message:', error);
            return {
                processed: false,
                error: error.message
            };
        }
    }

    // เพิ่ม rule ใหม่
    addResponseRule(keywords, responses, priority = 3) {
        this.responseRules.push({
            keywords: Array.isArray(keywords) ? keywords : [keywords],
            responses: Array.isArray(responses) ? responses : [responses],
            priority: priority
        });
    }

    // อัพเดท rule
    updateResponseRule(index, keywords, responses, priority) {
        if (this.responseRules[index]) {
            this.responseRules[index] = {
                keywords: Array.isArray(keywords) ? keywords : [keywords],
                responses: Array.isArray(responses) ? responses : [responses],
                priority: priority || this.responseRules[index].priority
            };
        }
    }

    // ลบ rule
    removeResponseRule(index) {
        if (this.responseRules[index]) {
            this.responseRules.splice(index, 1);
        }
    }

    // ดึง rules ทั้งหมด
    getAllRules() {
        return this.responseRules;
    }
}

module.exports = new AutoResponseService();

