import apiClient from './client';

const tasksApi = {
  /** GET /api/task — Lấy tất cả tasks của user hiện tại */
  getAll() {
    return apiClient.get('/task');
  },

  /** GET /api/task/by-post/{tradePostId} — Lấy tasks theo bài đăng */
  getByTradePost(tradePostId) {
    return apiClient.get(`/task/by-post/${tradePostId}`);
  },

  /** GET /api/task/{tradeId} — Lấy tasks theo trade */
  getByTrade(tradeId) {
    return apiClient.get(`/task/${tradeId}`);
  },

  /** POST /api/task/{tradePostId} — Tạo task mới */
  create(tradePostId, data) {
    return apiClient.post(`/task/${tradePostId}`, data);
  },

  /** PUT /api/task/{taskId} — Cập nhật task */
  update(taskId, data) {
    return apiClient.put(`/task/${taskId}`, data);
  },

  /** POST /api/task/approve/{taskId}/{yesOrNo} — Phê duyệt / từ chối task */
  approve(taskId, approve) {
    return apiClient.post(`/task/approve/${taskId}/${approve}`);
  },
};

export default tasksApi;
