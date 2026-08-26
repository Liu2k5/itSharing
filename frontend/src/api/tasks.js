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

  /** POST /api/task/{tradePostId}/{tradeId} — Tạo task mới */
  create(tradePostId, tradeId, data) {
    return apiClient.post(`/task/${tradePostId}/${tradeId ?? 0}`, data);
  },

  /** POST /api/task/approve/{taskId}/{tradeId}/{yesOrNo} — Phê duyệt / từ chối task (kèm lý do từ chối) */
  approve(taskId, tradeId, approve, rejectedReason) {
    return apiClient.post(`/task/approve/${taskId}/${tradeId ?? 0}/${approve}`, null, {
      params: { rejectedReason },
    });
  },
};

export default tasksApi;
