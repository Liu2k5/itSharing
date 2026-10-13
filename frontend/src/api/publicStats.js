import apiClient from './client';

const publicStatsApi = {
  /**
   * GET /api/public-stats — số liệu công khai cho trang giới thiệu:
   * thành viên, bài yêu cầu, bài cung cấp dịch vụ, giao dịch đã hoàn thành.
   */
  get() {
    return apiClient.get('/public-stats');
  },
};

export default publicStatsApi;
