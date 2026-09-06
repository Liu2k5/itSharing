import apiClient from './client';

const dashboardStatsApi = {
  /** GET /api/stats — số liệu thống kê trang chủ Moderator/Admin */
  get() {
    return apiClient.get('/stats');
  },
};

export default dashboardStatsApi;
