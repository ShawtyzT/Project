// Email Service (Placeholder - integrate with your email service)
// Examples: SendGrid, Mailgun, AWS SES, etc.

const sendEmail = async (to, subject, html, text) => {
  try {
    // TODO: Integrate with email service
    // Example with SendGrid:
    /*
    const sgMail = require('@sendgrid/mail');
    sgMail.setApiKey(process.env.EMAIL_SERVICE_API_KEY);
    
    const msg = {
      to: to,
      from: 'noreply@onechat.com',
      subject: subject,
      text: text,
      html: html,
    };
    
    await sgMail.send(msg);
    */
    
    console.log(`Email sent to ${to}: ${subject}`);
    return true;
  } catch (error) {
    console.error('Send email error:', error);
    throw error;
  }
};

// Send welcome email
const sendWelcomeEmail = async (email, username) => {
  const subject = 'ยินดีต้อนรับสู่ One Chat';
  const html = `
    <h1>สวัสดี ${username}!</h1>
    <p>ยินดีต้อนรับสู่ระบบ One Chat</p>
    <p>คุณสามารถเริ่มใช้งานระบบได้ทันที</p>
  `;
  const text = `สวัสดี ${username}! ยินดีต้อนรับสู่ระบบ One Chat`;
  
  return await sendEmail(email, subject, html, text);
};

// Send password reset email
const sendPasswordResetEmail = async (email, resetToken) => {
  const subject = 'รีเซ็ตรหัสผ่าน One Chat';
  const html = `
    <h1>รีเซ็ตรหัสผ่าน</h1>
    <p>คลิกที่ลิงก์ด้านล่างเพื่อรีเซ็ตรหัสผ่าน:</p>
    <a href="${process.env.FRONTEND_URL}/reset-password?token=${resetToken}">รีเซ็ตรหัสผ่าน</a>
  `;
  const text = `รีเซ็ตรหัสผ่าน: ${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
  
  return await sendEmail(email, subject, html, text);
};

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendPasswordResetEmail
};

