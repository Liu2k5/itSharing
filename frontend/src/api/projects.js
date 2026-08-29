import apiClient from './client';

const projectsApi = {
  /** GET /api/project — Danh sách dự án */
  getAll() {
    return apiClient.get('/project');
  },

  /** GET /api/project/{id} — Chi tiết dự án */
  get(id) {
    return apiClient.get(`/project/${id}`);
  },

  /** POST /api/project — Tạo dự án mới */
  create(data) {
    return apiClient.post('/project', data);
  },

  /** PUT /api/project/{id} — Cập nhật dự án */
  update(id, data) {
    return apiClient.put(`/project/${id}`, data);
  },

  /** DELETE /api/project/{id} — Xóa dự án */
  delete(id) {
    return apiClient.delete(`/project/${id}`);
  },

  /** GET /api/project-tracking — Theo dõi tiến độ dự án của user hiện tại */
  getTracking() {
    return apiClient.get('/project-tracking');
  },

  /** GET /api/project-tracking/{projectId} — Tiến độ của một dự án theo id */
  getTrackingByProject(projectId) {
    return apiClient.get(`/project-tracking/${projectId}`);
  },

  /** GET /api/project/{id}/tasks — Danh sách công việc (ProjectTask) của dự án */
  getTasks(id) {
    return apiClient.get(`/project/${id}/tasks`);
  },

  /** GET /api/project/{id}/members — Danh sách thành viên */
  getMembers(id) {
    return apiClient.get(`/project/${id}/members`);
  },

  /** POST /api/project/{id}/members — Thêm thành viên */
  addMember(id, username) {
    return apiClient.post(`/project/${id}/members`, username, {
      headers: { 'Content-Type': 'text/plain' },
    });
  },

  /** DELETE /api/project/{id}/members/{username} — Xóa thành viên */
  removeMember(id, username) {
    return apiClient.delete(`/project/${id}/members/${username}`);
  },
};

export default projectsApi;
