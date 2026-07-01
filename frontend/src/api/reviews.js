import apiClient from './client';

const reviewsApi = {
  /** GET /api/review/{postId} — Lấy đánh giá của một bài đăng */
  getByPost(postId) {
    return apiClient.get(`/review/${postId}`);
  },

  /** POST /api/review/{postId} — Tạo đánh giá mới */
  create(postId, data) {
    return apiClient.post(`/review/${postId}`, data);
  },
};

export default reviewsApi;
