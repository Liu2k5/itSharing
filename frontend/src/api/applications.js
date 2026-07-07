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

  /** POST /api/application/{tradePostId} — Tạo đơn ứng tuyển mới */
  create(tradePostId, data) {
    return apiClient.post(`/application/${tradePostId}`, data);
  },

  /** POST /api/application/approve/{applicationId}/{yesOrNo} — Phê duyệt / từ chối đơn */
  approve(applicationId, approve) {
    return apiClient.post(`/application/approve/${applicationId}/${approve}`);
  },
};

export default applicationsApi;
