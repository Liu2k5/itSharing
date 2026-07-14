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
  create(tradePostId, data, username1, username2) {
    return apiClient.post(`/task/${tradePostId}/${username1}/${username2}`, data);
  },

  /** POST /api/task/approve/{taskId}/{yesOrNo}/{username1}/{username2} — Phê duyệt / từ chối task */
  approve(taskId, approve, username1, username2) {
    return apiClient.post(`/task/approve/${taskId}/${approve}/${username1}/${username2}`);
  },
};

export default tasksApi;
