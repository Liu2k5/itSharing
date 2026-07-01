import apiClient from './client';

const evidenceApi = {
  /** GET /api/evidence — Lấy danh sách evidences */
  getAll() {
    return apiClient.get('/evidence');
  },

  /** POST /api/evidence — Gửi evidence / bằng chứng hoàn thành */
  submit(data) {
    return apiClient.post('/evidence', data);
  },
};

export default evidenceApi;
