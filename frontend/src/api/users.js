import apiClient from './client';

const usersApi = {
  /** GET /api/user — Lấy danh sách tất cả người dùng */
  getAll() {
    return apiClient.get('/user');
  },

  /** GET /api/user/{username} — Lấy thông tin người dùng theo username */
  get(username) {
    return apiClient.get(`/user/${username}`);
  },

  /** POST /api/user — Tạo người dùng mới */
  create(userData) {
    return apiClient.post('/user', userData);
  },

  /** PUT /api/user/{username} — Cập nhật thông tin người dùng */
  update(username, userData) {
    return apiClient.put(`/user/${username}`, userData);
  },

  /** DELETE /api/user/{username} — Xóa người dùng */
  delete(username) {
    return apiClient.delete(`/user/${username}`);
  },

  /** PUT /api/user/enable/{username} — Kích hoạt người dùng */
  enable(username) {
    return apiClient.put(`/user/enable/${username}`);
  },

  /** PUT /api/user/disable/{username} — Vô hiệu hóa người dùng */
  disable(username) {
    return apiClient.put(`/user/disable/${username}`);
  },
};

export default usersApi;
