import apiClient from './client';

/**
 * Đánh giá thành viên (số sao + nhận xét).
 *  - Người thuê dịch vụ đánh giá giao dịch sau khi giao dịch đã hoàn thành.
 *  - ADMIN/MODERATOR đánh giá một thành viên.
 */
const memberReviewsApi = {
  /** GET /api/member-review/{username} — danh sách đánh giá của một thành viên */
  getByMember(username) {
    return apiClient.get(`/member-review/${encodeURIComponent(username)}`);
  },

  /** POST /api/member-review/trade/{tradeId} — người thuê đánh giá giao dịch đã hoàn thành */
  createForTrade(tradeId, data) {
    return apiClient.post(`/member-review/trade/${tradeId}`, data);
  },

  /** POST /api/member-review/staff/{username} — quản trị viên đánh giá thành viên */
  createByStaff(username, data) {
    return apiClient.post(`/member-review/staff/${encodeURIComponent(username)}`, data);
  },
};

export default memberReviewsApi;
