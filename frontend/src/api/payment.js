import apiClient from './client';

/**
 * API Thanh toán (Payment).
 * Payment được tạo khi trade bước vào COMPLETION_PENDING — kèm mã QR VietQR để bên trả
 * chuyển khoản trực tiếp tới tài khoản ngân hàng của người nhận (toUser). Bên nhận xác nhận
 * "đã nhận tiền" → PAID → getPermittedActions mới cho phép hoàn tất (COMPLETION).
 */
const paymentApi = {
  /** GET /api/payment/by-trade/{tradeId} — Payment (kèm QR) của một giao dịch */
  getByTrade(tradeId) {
    return apiClient.get(`/payment/by-trade/${tradeId}`);
  },

  /** POST /api/payment/by-trade/{tradeId}/confirm — Bên nhận (toUser) xác nhận đã nhận tiền */
  confirmPaid(tradeId) {
    return apiClient.post(`/payment/by-trade/${tradeId}/confirm`);
  },

  /** POST /api/payment/by-trade/{tradeId}/mark-transferred — bên trả báo đã chuyển khoản */
  markTransferred(tradeId) {
    return apiClient.post(`/payment/by-trade/${tradeId}/mark-transferred`);
  },

  /** GET /api/payment/mine — Các khoản mình đang phải trả */
  getMine() {
    return apiClient.get('/payment/mine');
  },

  /** GET /api/payment/received — Các khoản mình được nhận */
  getReceived() {
    return apiClient.get('/payment/received');
  },

  /** GET /api/payment/pending — (admin/moderator) danh sách Payment chờ xác nhận */
  getPending() {
    return apiClient.get('/payment/pending');
  }
};

export default paymentApi;
