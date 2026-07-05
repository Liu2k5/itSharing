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
};

export default projectsApi;
