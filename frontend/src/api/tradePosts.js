import apiClient from './client';

/**
 * TradePost type codes (from backend enums):
 *   postType: REQUEST (2), OFFER (1)
 *   type: SURVEY (1), RESOURCE (2), SUPPORT (3), CONSULTATION (4), COLLABORATION (6)
 * We use string codes for the URL pattern: {postTypeCode}/{typeCode}
 */

const tradePostsApi = {
  /**
   * GET /api/trade-post/{postTypeCode}/{typeCode}
   * Lấy danh sách bài đăng theo loại
   */
  getByType(postTypeCode, typeCode, page = 0, size = 12, q = '') {
    const params = { page, size };
    if (q) params.q = q;
    return apiClient.get(`/trade-post/${postTypeCode}/${typeCode}`, { params });
  },

  /**
   * GET /api/trade-post/request/survey
   */
  getSurveyRequests(page = 0, size = 12) {
    return this.getByType('request', 'survey', page, size);
  },

  /**
   * GET /api/trade-post/offer/survey
   */
  getSurveyOffers(page = 0, size = 12) {
    return this.getByType('offer', 'survey', page, size);
  },

  /**
   * GET /api/trade-post/request/resource
   */
  getResourceRequests(page = 0, size = 12) {
    return this.getByType('request', 'resource', page, size);
  },

  /**
   * GET /api/trade-post/offer/resource
   */
  getResourceOffers(page = 0, size = 12) {
    return this.getByType('offer', 'resource', page, size);
  },

  /**
   * GET /api/trade-post/request/support
   */
  getSupportRequests(page = 0, size = 12) {
    return this.getByType('request', 'support', page, size);
  },

  /**
   * GET /api/trade-post/offer/support
   */
  getSupportOffers(page = 0, size = 12) {
    return this.getByType('offer', 'support', page, size);
  },

  /**
   * GET /api/trade-post/request/consultation
   */
  getConsultationRequests(page = 0, size = 12) {
    return this.getByType('request', 'consultation', page, size);
  },

  /**
   * GET /api/trade-post/offer/consultation
   */
  getConsultationOffers(page = 0, size = 12) {
    return this.getByType('offer', 'consultation', page, size);
  },

  /**
   * GET /api/trade-post/request/collaboration
   */
  getCollaborationRequests(page = 0, size = 12) {
    return this.getByType('request', 'collaboration', page, size);
  },

  /**
   * GET /api/trade-post/offer/collaboration
   */
  getCollaborationOffers(page = 0, size = 12) {
    return this.getByType('offer', 'collaboration', page, size);
  },

  /**
   * POST /api/trade-post — Tạo bài đăng mới
   * @param {Object} data - TradePostDto
   */
  create(data) {
    return apiClient.post('/trade-post', data);
  },

  /**
   * PUT /api/trade-post/{id} — Cập nhật bài đăng
   */
  update(id, data) {
    return apiClient.put(`/trade-post/${id}`, data);
  },

  /**
   * GET /api/trade-post/my/{typeCode} — Các bài đã đăng của chính user theo loại
   * (dùng cho tab "Bài của tôi" trên từng trang danh sách).
   */
  getMine(typeCode) {
    return apiClient.get(`/trade-post/my/${typeCode}`);
  },

  /**
   * DELETE /api/trade-post/{id} — Xóa bài đăng
   */
  delete(id) {
    return apiClient.delete(`/trade-post/${id}`);
  },

  /**
   * POST /api/trade-post/{id}/close — Chủ bài đăng đóng bài đăng
   */
  close(id) {
    return apiClient.post(`/trade-post/${id}/close`);
  },

  /**
   * POST /api/application/{tradePostId}/{tradeId} — Ứng tuyển / apply vào bài đăng
   */
  apply(tradePostId, tradeId, data) {
    return apiClient.post(`/application/${tradePostId}/${tradeId}`, data);
  },

  /**
   * GET /api/trade-post/{id}/available-actions
   * Lấy danh sách hành động nghiệp vụ có sẵn cho bài đăng
   */
  getAvailableActions(id, tradeId) {
    return apiClient.get(`/trade-post/${id}/available-actions`, { params: tradeId ? { tradeId } : {} });
  },

  /**
   * GET /api/trade-post/available-actions/batch?ids=1,2,3
   * Lấy actions cho nhiều bài đăng cùng lúc
   */
  getAvailableActionsBatch(ids) {
    return apiClient.get('/trade-post/available-actions/batch', { params: { ids: ids.join(',') } });
  },

  /**
   * POST /api/trade-post/{id}/connect-conversation
   * Tạo cuộc trò chuyện mới và liên kết với bài đăng
   * @param {Object} body - { conversationName: string }
   */
  connectConversation(id, body) {
    return apiClient.post(`/trade-post/${id}/connect-conversation`, body);
  },

  /**
   * DELETE /api/trade-post/{id}/disconnect-conversation
   * Gỡ liên kết cuộc trò chuyện khỏi bài đăng
   */
  disconnectConversation(id) {
    return apiClient.delete(`/trade-post/${id}/disconnect-conversation`);
  },

  /**
   * GET /api/trade-post/{id}/detail
   * Chi tiết bài đăng kèm participants, applications, tasks, evidence
   */
  getDetail(id) {
    return apiClient.get(`/trade-post/${id}/detail`);
  },

  /**
   * POST /api/trade-post/{id}/download
   * Tải xuống tệp đính kèm của bài đăng (RESOURCE OFFER)
   */
  download(id) {
    return apiClient.post(`/trade-post/${id}/download`, null, { responseType: 'blob' });
  },

  /**
   * GET /api/trade-post/moderation/pending — danh sách bài đăng chờ duyệt (Moderator)
   */
  getPendingPosts() {
    return apiClient.get('/trade-post/moderation/pending');
  },

  /**
   * POST /api/trade-post/approve/{id} — Moderator duyệt bài đăng
   */
  approvePost(id) {
    return apiClient.post(`/trade-post/approve/${id}`);
  },

  /**
   * POST /api/trade-post/approve/{id}/reject — Moderator từ chối bài đăng
   */
  rejectPost(id) {
    return apiClient.post(`/trade-post/approve/${id}/reject`);
  },
};

export default tradePostsApi;
