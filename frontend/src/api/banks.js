import apiClient from './client';

const banksApi = {
  /** GET /api/bank — Danh sách ngân hàng (mã BIN) */
  getBanks() {
    return apiClient.get('/bank');
  },
};

export default banksApi;
