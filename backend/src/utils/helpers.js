// Format date to Thai format
const formatThaiDate = (date) => {
  if (!date) return null;
  const d = new Date(date);
  const thaiMonths = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  return `${d.getDate()} ${thaiMonths[d.getMonth()]} ${d.getFullYear() + 543}`;
};

// Format datetime
const formatDateTime = (date) => {
  if (!date) return null;
  return new Date(date).toLocaleString('th-TH');
};

// Calculate time ago
const timeAgo = (date) => {
  if (!date) return 'ไม่ทราบ';
  const now = new Date();
  const past = new Date(date);
  const diffInSeconds = Math.floor((now - past) / 1000);

  if (diffInSeconds < 60) return 'เมื่อสักครู่';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} นาทีที่แล้ว`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} ชั่วโมงที่แล้ว`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} วันที่แล้ว`;
  return formatThaiDate(date);
};

// Pagination helper
const paginate = (page = 1, limit = 10) => {
  const offset = (page - 1) * limit;
  return { offset, limit };
};

// Sanitize input
const sanitize = (str) => {
  if (!str) return '';
  return str.toString().trim();
};

// Generate random string
const generateRandomString = (length = 10) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Validate email
const isValidEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

// Validate phone
const isValidPhone = (phone) => {
  const re = /^[0-9+\-\s()]+$/;
  return re.test(phone);
};

module.exports = {
  formatThaiDate,
  formatDateTime,
  timeAgo,
  paginate,
  sanitize,
  generateRandomString,
  isValidEmail,
  isValidPhone
};

