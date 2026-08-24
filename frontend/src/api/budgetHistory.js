import apiClient from './client';

/**
 * BudgetHistoryApi — Lịch sử biến động điểm (bucket) của người dùng.
 */
const budgetHistoryApi = {
  /** GET /api/budget-history — Lịch sử điểm của user hiện tại */
  getMine() {
    return apiClient.get('/budget-history');
  },

  /** GET /api/budget-history/all — Toàn bộ lịch sử điểm (admin/moderator) */
  getAll() {
    return apiClient.get('/budget-history/all');
  },
};

export default budgetHistoryApi;
