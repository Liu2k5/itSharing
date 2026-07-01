import apiClient from './client';

const rolePermissionsApi = {
  /** GET /api/role-permission — Lấy tất cả ánh xạ role-permission */
  getAll() {
    return apiClient.get('/role-permission');
  },

  /** GET /api/role-permission/role — Lấy danh sách các role */
  getRoles() {
    return apiClient.get('/role-permission/role');
  },

  /** GET /api/role-permission/permission — Lấy danh sách các permission */
  getPermissions() {
    return apiClient.get('/role-permission/permission');
  },

  /** GET /api/role-permission/role-permission/{role} — Lấy permissions theo role */
  getByRole(role) {
    return apiClient.get(`/role-permission/role-permission/${role}`);
  },

  /** POST /api/role-permission/role-permission/{role}/{permission} — Thêm permission cho role */
  add(role, permission) {
    return apiClient.post(`/role-permission/role-permission/${role}/${permission}`);
  },

  /** DELETE /api/role-permission/role-permission/{role}/{permission} — Xóa permission khỏi role */
  remove(role, permission) {
    return apiClient.delete(`/role-permission/role-permission/${role}/${permission}`);
  },
};

export default rolePermissionsApi;
