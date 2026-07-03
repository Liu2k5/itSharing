import apiClient from './client';

const userManagementApi = {
  /** GET /api/user-management — Lấy danh sách tất cả người dùng */
  getAll() {
    return apiClient.get('/user-management');
  },

  /** GET /api/user-management/{username} — Lấy thông tin người dùng theo username */
  get(username) {
    return apiClient.get(`/user-management/${username}`);
  },

  /** POST /api/user-management — Tạo người dùng mới */
  create(userData) {
    return apiClient.post('/user-management', userData);
  },

  /** PUT /api/user-management/{username} — Cập nhật thông tin người dùng */
  update(username, userData) {
    return apiClient.put(`/user-management/${username}`, userData);
  },

  /** DELETE /api/user-management/{username} — Xóa người dùng */
  delete(username) {
    return apiClient.delete(`/user-management/${username}`);
  },

  /** PUT /api/user-management/enable/{username} — Kích hoạt người dùng */
  enable(username) {
    return apiClient.put(`/user-management/enable/${username}`);
  },

  /** PUT /api/user-management/disable/{username} — Vô hiệu hóa người dùng */
  disable(username) {
    return apiClient.put(`/user-management/disable/${username}`);
  },
};

export default userManagementApi;
