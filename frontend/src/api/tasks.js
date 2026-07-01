import apiClient from './client';

const tasksApi = {
  /** GET /api/task — Lấy tất cả tasks của user hiện tại */
  getAll() {
    return apiClient.get('/task');
  },

  /** GET /api/task/{tradeId} — Lấy tasks theo trade */
  getByTrade(tradeId) {
    return apiClient.get(`/task/${tradeId}`);
  },

  /** POST /api/task/{tradeId} — Tạo task mới */
  create(tradeId, data) {
    return apiClient.post(`/task/${tradeId}`, data);
  },

  /** PUT /api/task/{taskId} — Cập nhật task */
  update(taskId, data) {
    return apiClient.put(`/task/${taskId}`, data);
  },

  /** POST /api/task/approve/{taskId} — Phê duyệt task */
  approve(taskId, approve) {
    return apiClient.post(`/task/approve/${taskId}`, approve);
  },
};

export default tasksApi;
