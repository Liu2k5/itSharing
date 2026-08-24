import apiClient from './client';

const notificationsApi = {
  /** GET /api/notification — Lấy danh sách thông báo */
  getAll() {
    return apiClient.get('/notification');
  },

  /** POST /api/notification — Tạo thông báo cho user hiện tại */
  create(data) {
    return apiClient.post('/notification', data);
  },

  /** PUT /api/notification/mark-read/{id} — Đánh dấu đã đọc một thông báo */
  markRead(id) {
    return apiClient.put(`/notification/mark-read/${id}`);
  },

  /** PUT /api/notification/mark-all-read — Đánh dấu tất cả đã đọc */
  markAllRead() {
    return apiClient.put('/notification/mark-all-read');
  },
};

export default notificationsApi;
