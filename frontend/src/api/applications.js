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

  /** POST /api/application/approve/{applicationId}/{yesOrNo}/{tradeId} — Phê duyệt / từ chối đơn */
  approve(applicationId, approve, tradeId) {
    return apiClient.post(`/application/approve/${applicationId}/${approve}/${tradeId ?? 0}`);
  },
};

export default applicationsApi;
