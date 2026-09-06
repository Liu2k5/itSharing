import apiClient from './client';

/**
 * Báo cáo nội dung (Report).
 * contentType: 'TRADE_POST' | 'MESSAGE' | 'FORUM_POST' | 'COMMENT'
 */
const reportsApi = {
  /** GET /api/report?status=PENDING — danh sách báo cáo (Moderator/Admin) */
  getAll(status) {
    return apiClient.get('/report', { params: status ? { status } : {} });
  },

  /** POST /api/report — gửi báo cáo nội dung */
  create(data) {
    return apiClient.post('/report', data);
  },

  /** PUT /api/report/{id} — Moderator/Admin xử lý (RESOLVED / REJECTED) */
  handle(id, data) {
    return apiClient.put(`/report/${id}`, data);
  },
};

export default reportsApi;
