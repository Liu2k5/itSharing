import apiClient from './client';

const evidenceApi = {
  /** GET /api/evidence/{tradePostId} — Lấy evidences của một bài đăng */
  getByPost(tradePostId) {
    return apiClient.get(`/evidence/${tradePostId}`);
  },

  /** POST /api/evidence/{tradePostId}/{tradeId} — Gửi evidence / bằng chứng hoàn thành */
  submit(tradePostId, data, tradeId) {
    return apiClient.post(`/evidence/${tradePostId}/${tradeId ?? 0}`, data);
  },

  /** POST /api/evidence/approve/{evidenceId}/{yesOrNo}/{tradeId} — Phê duyệt / từ chối evidence */
  approve(evidenceId, yesOrNo, tradeId) {
    return apiClient.post(`/evidence/approve/${evidenceId}/${yesOrNo}/${tradeId ?? 0}`);
  }
};

export default evidenceApi;