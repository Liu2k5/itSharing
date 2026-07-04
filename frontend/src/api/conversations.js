import apiClient from './client';

const conversationsApi = {
  /** GET /api/conversation — Danh sách cuộc hội thoại của tôi */
  getMyConversations() {
    return apiClient.get('/conversation');
  },

  /** GET /api/conversation/{id} — Chi tiết cuộc hội thoại (tất cả messages) */
  getConversation(id) {
    return apiClient.get(`/conversation/${id}`);
  },

  /** GET /api/conversation/{id}/messages?page=0&size=20 — Messages phân trang */
  getMessages(id, page = 0, size = 20) {
    return apiClient.get(`/conversation/${id}/messages`, { params: { page, size } });
  },

  /** POST /api/conversation — Tạo cuộc hội thoại mới */
  create(data) {
    return apiClient.post('/conversation', data);
  },

  /** POST /api/conversation/{id}/message — Gửi tin nhắn */
  sendMessage(id, content) {
    return apiClient.post(`/conversation/${id}/message`, { content });
  },

  /** GET /api/conversation/{id}/participants — Danh sách thành viên */
  getParticipants(id) {
    return apiClient.get(`/conversation/${id}/participants`);
  },

  /** PUT /api/conversation/{id}/name — Đổi tên nhóm */
  updateName(id, name) {
    return apiClient.put(`/conversation/${id}/name`, name, {
      headers: { 'Content-Type': 'text/plain' },
    });
  },

  /** DELETE /api/conversation/{id} — Xóa cuộc hội thoại (chỉ owner) */
  delete(id) {
    return apiClient.delete(`/conversation/${id}`);
  },

  /** POST /api/conversation/{id}/leave — Rời nhóm */
  leave(id) {
    return apiClient.post(`/conversation/${id}/leave`);
  },

  /** POST /api/conversation/{id}/participant — Thêm thành viên */
  addParticipant(id, username) {
    return apiClient.post(`/conversation/${id}/participant`, username, {
      headers: { 'Content-Type': 'text/plain' },
    });
  },

  /** DELETE /api/conversation/{id}/participant/{username} — Xóa thành viên */
  removeParticipant(id, username) {
    return apiClient.delete(`/conversation/${id}/participant/${username}`);
  },

  /** PUT /api/conversation/{id}/owner — Chuyển quyền sở hữu */
  updateOwner(id, username) {
    return apiClient.put(`/conversation/${id}/owner`, username, {
      headers: { 'Content-Type': 'text/plain' },
    });
  },
};

export default conversationsApi;
