import apiClient from './client';

const evidenceApi = {
  /** GET /api/evidence/{tradePostId} — Lấy evidences của một bài đăng */
  getByPost(tradePostId) {
    return apiClient.get(`/evidence/${tradePostId}`);
  },

  /** POST /api/evidence/{tradePostId}/{tradeId} — Gửi evidence / bằng chứng hoàn thành */
  submit(tradePostId, tradeId, data) {
    return apiClient.post(`/evidence/${tradePostId}/${tradeId ?? 0}`, data);
  },

  /** POST /api/evidence/approve/{evidenceId}/{tradeId}/{yesOrNo} — Phê duyệt / từ chối evidence (kèm lý do từ chối) */
  approve(evidenceId, tradeId, yesOrNo, rejectedReason) {
    return apiClient.post(`/evidence/approve/${evidenceId}/${tradeId ?? 0}/${yesOrNo}`, null, {
      params: { rejectedReason },
    });
  }
};

export default evidenceApi;