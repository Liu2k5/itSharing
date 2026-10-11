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

/**
 * "Chờ rồi thử lại" cho các lỗi TẠM THỜI.
 *
 * Bối cảnh: backend (hoặc proxy của Next) có thể chưa sẵn sàng trong vài giây —
 * đang khởi động, spring-boot-devtools tự restart sau khi recompile, mạng chập chờn,
 * gateway trả 502/503/504. Trước đây chỉ cần request ĐẦU TIÊN lỗi là trang hiện
 * lỗi ngay, trong khi bấm F5 (tải lại) thì mọi thứ lại bình thường.
 *
 * Giải pháp: gặp lỗi tạm thời thì KHÔNG báo lỗi ngay, mà đợi một khoảng
 * (tăng dần theo cấp số nhân + nhiễu ngẫu nhiên) rồi thử lại. Nhờ vậy trang vẫn
 * ở trạng thái "đang tải" thêm vài giây thay vì hiển thị lỗi.
 *
 * Mặc định: chỉ thử lại request ĐỌC dữ liệu (get/head/options) để tránh ghi trùng.
 *  - Muốn thử lại cả POST/PUT/DELETE: truyền `retry: true` trong config của request.
 *  - Muốn TẮT thử lại cho một request: truyền `skipRetry: true`.
 */
const RETRY = {
    maxAttempts: 4,        // tổng số lần gọi: 1 lần đầu + 3 lần thử lại
    initialDelayMs: 600,   // chờ bao lâu trước lần thử lại đầu tiên
    maxDelayMs: 6000,      // trần thời gian chờ giữa 2 lần thử
    factor: 2.2,           // hệ số tăng dần (backoff)
    jitter: 0.25,          // ngẫu nhiên ±25% để nhiều request không dồn cùng lúc
    methods: ['get', 'head', 'options'],
    // Các mã lỗi có thể là tạm thời. Riêng 404/500 chỉ được thử lại khi body
    // KHÔNG phải lỗi nghiệp vụ của backend (backend luôn trả JSON {message}),
    // còn lỗi hạ tầng (proxy/gateway) thường trả HTML hoặc body rỗng.
    statuses: [404, 408, 425, 429, 500, 502, 503, 504],
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Thời gian chờ cho lần thử lại thứ `attempt` (1-based). */
function retryDelay(attempt) {
    const base = Math.min(RETRY.initialDelayMs * Math.pow(RETRY.factor, attempt - 1), RETRY.maxDelayMs);
    const jitter = base * RETRY.jitter * (Math.random() * 2 - 1);
    return Math.max(0, Math.round(base + jitter));
}

/** Lỗi nghiệp vụ do backend trả về (body JSON có {message}/{error}) — thử lại vô nghĩa. */
function isBusinessError(error) {
    const data = error.response?.data;
    return Boolean(data && typeof data === 'object' && (data.message || data.error));
}

/** Quyết định request này có nên được thử lại hay không. */
function shouldRetry(error, config) {
    if (config.skipRetry) return false;
    if (axios.isCancel(error) || error.code === 'ERR_CANCELED') return false;

    const method = (config.method || 'get').toLowerCase();
    if (!RETRY.methods.includes(method) && config.retry !== true) return false;

    // Mất kết nối / lỗi DNS / backend chưa mở cổng
    if (!error.response) return true;
    // Timeout của axios
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') return true;

    const status = error.response.status;
    // 401/403 là lỗi xác thực/phân quyền — thử lại không giúp gì
    if (status === 401 || status === 403) return false;
    if (!RETRY.statuses.includes(status)) return false;

    // 404/500 có message nghiệp vụ = lỗi thật, trả về ngay cho trang xử lý
    return !isBusinessError(error);
}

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

// Response interceptor: chờ & thử lại lỗi tạm thời, sau đó mới xử lý lỗi thật
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config || {};
    const url = config.url || '';
    const attempt = config._retryAttempt || 0;

    // Còn lượt thử lại và lỗi thuộc dạng tạm thời → đợi rồi gọi lại
    if (attempt < RETRY.maxAttempts - 1 && shouldRetry(error, config)) {
      const nextAttempt = attempt + 1;
      const wait = retryDelay(nextAttempt);
      const reason = error.response ? `HTTP ${error.response.status}` : (error.code || 'không kết nối được');
      console.warn(`[API] ${url} lỗi tạm thời (${reason}) — chờ ${wait}ms rồi thử lại lần ${nextAttempt}/${RETRY.maxAttempts - 1}`);
      await sleep(wait);
      return apiClient.request({ ...config, _retryAttempt: nextAttempt });
    }

    const status = error.response?.status;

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
