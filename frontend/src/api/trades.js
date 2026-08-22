import apiClient from './client';

const tradesApi = {
  /** GET /api/trade/by-post/{tradePostId} — Lấy các trade (kèm tradeId) của user hiện tại cho một bài đăng */
  getByPost(tradePostId) {
    return apiClient.get(`/trade/by-post/${tradePostId}`);
  },
};

export default tradesApi;
