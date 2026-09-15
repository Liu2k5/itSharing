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
};

export default membershipApi;
