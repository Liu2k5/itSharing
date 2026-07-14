import apiClient from './client';

const evidenceApi = {
  /** GET /api/evidence/{tradePostId} — Lấy evidences của một bài đăng */
  getByPost(tradePostId) {
    return apiClient.get(`/evidence/${tradePostId}`);
  },

  /** POST /api/evidence/{tradePostId} — Gửi evidence / bằng chứng hoàn thành */
  submit(tradePostId, data, username1, username2) {
    return apiClient.post(`/evidence/${tradePostId}/${username1}/${username2}`, data);
  },

  /** POST /api/evidence/approve/{evidenceId}/{yesOrNo}/{username1}/{username2} — Phê duyệt / từ chối evidence */
  approve(evidenceId, yesOrNo, username1, username2) {
    return apiClient.post(`/evidence/approve/${evidenceId}/${yesOrNo}/${username1}/${username2}`);
  }
};

export default evidenceApi;