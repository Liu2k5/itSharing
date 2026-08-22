import apiClient from './client';

const applicationsApi = {
  /** GET /api/application — Lấy danh sách đơn ứng tuyển của user hiện tại */
  getAll() {
    return apiClient.get('/application');
  },

  /** GET /api/application/{tradePostId} — Lấy đơn ứng tuyển cho một bài đăng */
  getByPost(tradePostId) {
    return apiClient.get(`/application/${tradePostId}`);
  },

  /** POST /api/application/{tradePostId}/{tradeId} — Tạo đơn ứng tuyển mới */
  create(tradePostId, data, tradeId) {
    return apiClient.post(`/application/${tradePostId}/${tradeId ?? 0}`, data);
  },

  /** POST /api/application/approve/{applicationId}/{tradeId}/{yesOrNo} — Phê duyệt / từ chối đơn */
  approve(applicationId, tradeId, approve) {
    return apiClient.post(`/application/approve/${applicationId}/${tradeId ?? 0}/${approve}`);
  },
};

export default applicationsApi;
