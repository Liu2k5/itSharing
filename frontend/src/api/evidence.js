import apiClient from './client';

const evidenceApi = {
  /** GET /api/evidence/{tradePostId} — Lấy evidences của một bài đăng */
  getByPost(tradePostId) {
    return apiClient.get(`/evidence/${tradePostId}`);
  },

  /** POST /api/evidence/{tradePostId} — Gửi evidence / bằng chứng hoàn thành */
  submit(tradePostId, data) {
    return apiClient.post(`/evidence/${tradePostId}`, data);
  },

  /** POST /api/evidence/approve/{evidenceId}/{yesOrNo} — Phê duyệt / từ chối evidence */
  approve(evidenceId, yesOrNo) {
    return apiClient.post(`/evidence/approve/${evidenceId}/${yesOrNo}`);
  }
};

export default evidenceApi;