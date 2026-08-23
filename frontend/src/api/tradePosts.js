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
  getByType(postTypeCode, typeCode) {
    return apiClient.get(`/trade-post/${postTypeCode}/${typeCode}`);
  },

  /**
   * GET /api/trade-post/request/survey
   */
  getSurveyRequests() {
    return apiClient.get('/trade-post/request/survey');
  },

  /**
   * GET /api/trade-post/offer/survey
   */
  getSurveyOffers() {
    return apiClient.get('/trade-post/offer/survey');
  },

  /**
   * GET /api/trade-post/request/resource
   */
  getResourceRequests() {
    return apiClient.get('/trade-post/request/resource');
  },

  /**
   * GET /api/trade-post/offer/resource
   */
  getResourceOffers() {
    return apiClient.get('/trade-post/offer/resource');
  },

  /**
   * GET /api/trade-post/request/support
   */
  getSupportRequests() {
    return apiClient.get('/trade-post/request/support');
  },

  /**
   * GET /api/trade-post/offer/support
   */
  getSupportOffers() {
    return apiClient.get('/trade-post/offer/support');
  },

  /**
   * GET /api/trade-post/request/consultation
   */
  getConsultationRequests() {
    return apiClient.get('/trade-post/request/consultation');
  },

  /**
   * GET /api/trade-post/offer/consultation
   */
  getConsultationOffers() {
    return apiClient.get('/trade-post/offer/consultation');
  },

  /**
   * GET /api/trade-post/request/collaboration
   */
  getCollaborationRequests() {
    return apiClient.get('/trade-post/request/collaboration');
  },

  /**
   * GET /api/trade-post/offer/collaboration
   */
  getCollaborationOffers() {
    return apiClient.get('/trade-post/offer/collaboration');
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
   * DELETE /api/trade-post/{id} — Xóa bài đăng
   */
  delete(id) {
    return apiClient.delete(`/trade-post/${id}`);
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
};

export default tradePostsApi;
