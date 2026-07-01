import apiClient from './client';

const complaintsApi = {
  /** GET /api/complaint — Lấy danh sách khiếu nại */
  getAll() {
    return apiClient.get('/complaint');
  },

  /** GET /api/complaint/{id} — Lấy khiếu nại theo ID */
  getById(id) {
    return apiClient.get(`/complaint/${id}`);
  },

  /** POST /api/complaint — Tạo khiếu nại mới */
  create(data) {
    return apiClient.post('/complaint', data);
  },

  /** PUT /api/complaint/{id} — Cập nhật khiếu nại */
  update(id, data) {
    return apiClient.put(`/complaint/${id}`, data);
  },

  /** DELETE /api/complaint/{id} — Xóa khiếu nại */
  delete(id) {
    return apiClient.delete(`/complaint/${id}`);
  },
};

export default complaintsApi;
