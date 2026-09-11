import apiClient, { TOKEN_KEY } from './client';

const authApi = {
  /** GET /api/auth/me — Lấy thông tin người dùng hiện tại (token gắn tự động qua interceptor) */
  getCurrentUser() {
    return apiClient.get('/auth/me');
  },

  /** POST /api/auth/login — Đăng nhập, nhận JWT token và lưu vào localStorage */
  login(username, password) {
    return apiClient.post('/auth/login', { username, password })
      .then((res) => {
        if (res.data?.token && typeof window !== 'undefined') {
          localStorage.setItem(TOKEN_KEY, res.data.token);
        }
        return res;
      });
  },

  /** POST /api/auth/register — Đăng ký user mới (NH + số TK bắt buộc) */
  register(username, password, fullname, email, bankBin, bankAccountNumber) {
    return apiClient.post('/auth/register', { username, password, fullname, email, bankBin, bankAccountNumber });
  },

  /** GET /api/auth/verify-email — Kích hoạt tài khoản bằng token xác thực */
  verifyEmail(token) {
    return apiClient.get('/auth/verify-email', { params: { token } });
  },

  /** POST /api/auth/forgot-password — Gửi email khôi phục mật khẩu */
  forgotPassword(email) {
    return apiClient.post('/auth/forgot-password', { email });
  },

  /** POST /api/auth/reset-password — Đặt lại mật khẩu bằng token */
  resetPassword(token, password) {
    return apiClient.post('/auth/reset-password', { token, password });
  },

  /** POST /api/logout — Đăng xuất: xóa JWT token cục bộ */
  logout() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(TOKEN_KEY);
    }
    return Promise.resolve();
  },
};

export default authApi;
