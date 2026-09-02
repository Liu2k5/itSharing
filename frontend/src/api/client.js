import axios from 'axios';

// Key lưu JWT token trong localStorage
const TOKEN_KEY = 'itsharing_token';

const apiClient = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: tự gắn JWT token vào mỗi request
apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem(TOKEN_KEY);
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';

    // Token hết hạn / không hợp lệ: xóa token và thông báo tại chỗ.
    if (status === 401 && typeof window !== 'undefined'
        && !url.includes('/auth/login') && !url.includes('/auth/me')) {
      localStorage.removeItem(TOKEN_KEY);
    }

    const message = error.response?.data?.message || error.response?.data?.error || error.message;
    if (typeof window !== 'undefined' && typeof window.__appPopup === 'function') {
      window.__appPopup(message, 'error');
    }
    console.error(`[API Error] ${url}: ${message}`);
    return Promise.reject(error);
  }
);

export default apiClient;
export { TOKEN_KEY };
