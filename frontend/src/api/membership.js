import apiClient from './client';

/**
 * API gói người dùng (membership): xem gói + hạn mức + mức sử dụng,
 * xem bảng giá 3 gói và (Admin/Moderator) gán gói cho người dùng.
 */
const membershipApi = {
  /** GET /api/membership/me — gói hiện tại + hạn mức + mức sử dụng của tôi */
  getMyMembership() {
    return apiClient.get('/membership/me');
  },

  /** GET /api/membership/packages — danh sách 3 gói (Free / Bạc / Vàng) */
  getPackages() {
    return apiClient.get('/membership/packages');
  },

  /**
   * PUT /api/membership/users/{username}/package/{code}?durationDays=180
   * Gán gói cho một người dùng (FREE | SILVER | GOLD) — chỉ Admin/Moderator.
   */
  setUserPackage(username, code, durationDays) {
    return apiClient.put(`/membership/users/${username}/package/${code}`, null, {
      params: durationDays ? { durationDays } : {},
    });
  },

  // ─── Đơn mua gói (membership order) ───────────────────────────────────────

  /**
   * POST /api/membership/orders?packageCode=SILVER
   * Tạo đơn mua gói (kèm link PayOS hoặc QR VietQR). Nếu đang có đơn chờ cho cùng
   * gói thì backend trả lại đơn đó.
   */
  createOrder(packageCode) {
    return apiClient.post('/membership/orders', null, { params: { packageCode } });
  },

  /** GET /api/membership/orders/mine — danh sách đơn mua gói của tôi */
  getMyOrders() {
    return apiClient.get('/membership/orders/mine');
  },

  /** GET /api/membership/orders/pending — đơn chờ thanh toán (ADMIN/MODERATOR) */
  getPendingOrders() {
    return apiClient.get('/membership/orders/pending');
  },

  /** GET /api/membership/orders/{id} — chi tiết một đơn */
  getOrder(id) {
    return apiClient.get(`/membership/orders/${id}`);
  },

  /** POST /api/membership/orders/{id}/claim — tôi đã chuyển khoản */
  claimPaid(id, note) {
    return apiClient.post(`/membership/orders/${id}/claim`, { note: note || null });
  },

  /** POST /api/membership/orders/{id}/confirm — xác nhận đã nhận tiền & kích hoạt gói */
  confirmOrder(id) {
    return apiClient.post(`/membership/orders/${id}/confirm`);
  },

  /** POST /api/membership/orders/{id}/cancel — huỷ đơn đang chờ */
  cancelOrder(id) {
    return apiClient.post(`/membership/orders/${id}/cancel`);
  },
};

export default membershipApi;
