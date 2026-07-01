import apiClient from './client';

const authApi = {
  /** GET /api/auth/me — Lấy thông tin người dùng hiện tại */
  getCurrentUser() {
    return apiClient.get('/auth/me');
  },

  /** POST /api/login — Đăng nhập (qua Next.js proxy đến Spring Security) */
  login(username, password) {
    const params = new URLSearchParams();
    params.append('username', username);
    params.append('password', password);
    return apiClient.post('/login', params, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
  },

  /** POST /api/logout — Đăng xuất (qua Next.js proxy đến Spring Security) */
  logout() {
    return apiClient.post('/logout');
  },
};

export default authApi;
