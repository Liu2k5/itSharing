import apiClient from './client';

/**
 * API diễn đàn (forum). Kèm các endpoint KIỂM DUYỆT bài viết:
 * gói Free → bài viết "chờ duyệt", gói Bạc/Vàng → không cần chờ.
 */
const forumApi = {
  /** GET /api/forum?q= — danh sách bài viết đã duyệt (kèm bài của chính mình đang chờ duyệt) */
  getAll(q) {
    return apiClient.get('/forum', { params: q ? { q } : {} });
  },

  /** GET /api/forum/{id} — chi tiết bài viết */
  get(id) {
    return apiClient.get(`/forum/${id}`);
  },

  /** POST /api/forum — tạo bài viết */
  create(data) {
    return apiClient.post('/forum', data);
  },

  /** DELETE /api/forum/{id} — xóa bài viết của mình */
  remove(id) {
    return apiClient.delete(`/forum/${id}`);
  },

  /** POST /api/forum/{id}/comment — bình luận */
  addComment(id, body) {
    return apiClient.post(`/forum/${id}/comment`, body);
  },

  /** GET /api/forum/{id}/comments — danh sách bình luận */
  getComments(id) {
    return apiClient.get(`/forum/${id}/comments`);
  },

  /** GET /api/forum/moderation/pending — bài viết CHỜ DUYỆT (Moderator/Admin) */
  getPendingPosts() {
    return apiClient.get('/forum/moderation/pending');
  },

  /** POST /api/forum/{id}/approve — duyệt bài viết (Moderator/Admin) */
  approve(id) {
    return apiClient.post(`/forum/${id}/approve`);
  },

  /** POST /api/forum/{id}/reject — từ chối bài viết (Moderator/Admin) */
  reject(id) {
    return apiClient.post(`/forum/${id}/reject`);
  },

  /**
   * POST /api/forum/{id}/resource — đính kèm tệp vào bài viết (multipart/form-data)
   * LƯU Ý: phải đi qua apiClient để có JWT, nếu không sẽ bị 401.
   */
  uploadResource(id, file) {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post(`/forum/${id}/resource`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  /** POST /api/forum/{id}/comment/{commentId}/resource — đính kèm tệp vào bình luận */
  uploadCommentResource(id, commentId, file) {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post(`/forum/${id}/comment/${commentId}/resource`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  /** GET /api/forum/{id}/resources — danh sách tệp của bài viết */
  getResources(id) {
    return apiClient.get(`/forum/${id}/resources`);
  },

  /** DELETE /api/forum/{commentId}/comment — xóa bình luận của mình */
  removeComment(commentId) {
    return apiClient.delete(`/forum/${commentId}/comment`);
  },
};

export default forumApi;
