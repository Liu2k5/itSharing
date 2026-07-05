import apiClient from './client';

const tradeResourcesApi = {
  /** GET /api/trade-resource — Danh sách tất cả tệp */
  getAll() {
    return apiClient.get('/trade-resource');
  },

  /** GET /api/trade-resource/{id} — Chi tiết tệp */
  get(id) {
    return apiClient.get(`/trade-resource/${id}`);
  },

  /** POST /api/trade-resource/upload — Tải lên tệp mới */
  upload(file, type = 'FREE') {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);
    return apiClient.post('/trade-resource/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  /** GET /api/trade-resource/{id}/download — Tải xuống tệp */
  download(id) {
    return apiClient.get(`/trade-resource/${id}/download`, { responseType: 'blob' });
  },

  /** DELETE /api/trade-resource/{id} — Xóa tệp */
  delete(id) {
    return apiClient.delete(`/trade-resource/${id}`);
  },
};

export default tradeResourcesApi;
