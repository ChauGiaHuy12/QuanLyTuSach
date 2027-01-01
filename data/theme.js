// data/theme.js

export const COLORS = {
  primary: "#0F8B8D",      
  header: "#0A273B",       
  bg: "#F4F7FA",           
  card: "#FFFFFF",         
  text: "#1E293B",        
  subText: "#64748B",      
  border: "#E2E8F0",       
  danger: "#DC2626",       
  warning: "#D97706",     
  success: "#16A34A",  
  info: "#2563EB",       
};

export const CATEGORIES = [
  "Tất cả",
  "Kỹ năng",
  "Văn học",
  "Công nghệ",
  "Kinh tế",
  "Tâm lý",
  "Lịch sử",
  "Khoa học",
];

export const STATUSES = [
  "Tất cả",
  "Chưa đọc",
  "Đang đọc",
  "Đã đọc",
  "Cho mượn",
];

// Lấy ngày hôm nay dạng YYYY-MM-DD (dễ so sánh quá hạn)
export function getTodayString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Tính phần trăm hoàn thành đọc sách (0 - 100%)
export function calcProgress(book) {
  const total = Number(book.totalPages) || 0;
  const current = Number(book.currentPage) || 0;
  if (total <= 0) return 0;
  const percent = Math.round((current / total) * 100);
  return Math.min(100, Math.max(0, percent));
}

// Kiểm tra sách cho mượn đã quá ngày hẹn trả chưa
export function isOverdue(book) {
  if (book.status !== "Cho mượn" || !book.dueDate) return false;
  return book.dueDate < getTodayString();
}

// Trả về màu sắc tương ứng cho từng trạng thái
export function getStatusColor(status) {
  switch (status) {
    case "Đã đọc":
      return COLORS.success;
    case "Đang đọc":
      return COLORS.info;
    case "Cho mượn":
      return COLORS.warning;
    default:
      return COLORS.subText;
  }
}