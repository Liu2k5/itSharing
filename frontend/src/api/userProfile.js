import apiClient from './client';

const userProfileApi = {
  /** GET /api/user/profile — Lấy thông tin cá nhân */
  getProfile() {
    return apiClient.get('/user/profile');
  },

  /** PUT /api/user/profile — Cập nhật thông tin cá nhân */
  updateProfile(data) {
    return apiClient.put('/user/profile', data);
  },

  /** PUT /api/user/password — Đổi mật khẩu */
  changePassword(data) {
    return apiClient.put('/user/password', data);
  },

  /** GET /api/user/skill — Lấy danh sách kỹ năng của tôi */
  getSkills() {
    return apiClient.get('/user/skill');
  },

  /** POST /api/user/skill — Thêm kỹ năng */
  addSkill(data) {
    return apiClient.post('/user/skill', data);
  },

  /** PUT /api/user/skill — Cập nhật kỹ năng */
  updateSkill(data) {
    return apiClient.put('/user/skill', data);
  },

  /** DELETE /api/user/skill/{skillId} — Xóa kỹ năng */
  removeSkill(skillId) {
    return apiClient.delete(`/user/skill/${skillId}`);
  },

  /** GET /api/user/member/{username} — Xem hồ sơ thành viên khác */
  getMemberProfile(username) {
    return apiClient.get(`/user/member/${username}`);
  },
};

export default userProfileApi;
