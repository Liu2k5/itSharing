import apiClient from './client';

const evidenceApi = {
  /** GET /api/evidence/{tradeId} — Lấy evidences của một trade */
  getByTrade(tradeId) {
    return apiClient.get(`/evidence/${tradeId}`);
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
  },

  /**
   * POST /api/evidence/approve/{tradeId}/{yesOrNo} — Duyệt / từ chối khi KHÔNG có bản ghi bằng chứng
   * (bên nộp không đính kèm tệp): chỉ chuyển bước nghiệp vụ.
   */
  approveWithoutEvidence(tradeId, yesOrNo, rejectedReason) {
    return apiClient.post(`/evidence/approve/${tradeId ?? 0}/${yesOrNo}`, null, {
      params: { rejectedReason },
    });
  },
};

export default evidenceApi;