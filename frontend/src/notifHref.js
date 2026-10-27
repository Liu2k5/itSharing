/**
 * Tính đường dẫn mở từ thông báo.
 *
 * Backend trả `url` = đường dẫn trang đích (enum NotificationUrl → path, ví dụ `/forum`,
 * `/trade-post`, `/project-tracking`...) và `relatedId` = id đối tượng liên quan
 * (id bài đăng / bài viết / dự án / giao dịch...).
 *
 * Dùng CHUNG cho chuông thông báo (AppShell), dashboard (DashboardNotifications) và
 * trang `/notification` để 3 nơi không bị lệch nhau.
 */
export function notifHref(notif) {
  if (!notif) return '/';
  const url = notif.url || '';
  if (notif.relatedId) {
    if (url.includes('/forum')) return `/forum/${notif.relatedId}`;
    if (url.includes('/project-tracking')) return `/project-tracking?projectId=${notif.relatedId}`;
    if (url.includes('/project-task')) return `/project-task/${notif.relatedId}`;
    if (url.includes('/conversation')) return `/conversation?id=${notif.relatedId}`;
    // Thông báo gói thành viên: relatedId là ID ĐƠN MUA GÓI (không phải bài đăng giao dịch).
    // Trang /membership tự mở modal đúng đơn khi có ?orderId=
    if (url.includes('/membership')) return `/membership?orderId=${notif.relatedId}`;
    // Mặc định: thông báo gắn với một bài đăng giao dịch
    return `/trade-post/detail?id=${notif.relatedId}`;
  }
  return url || '/';
}

export default notifHref;
