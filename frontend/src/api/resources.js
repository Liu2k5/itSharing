import apiClient from './client';

const resourcesApi = {
  /** GET /api/resource — Danh sách tất cả tệp */
  getAll() {
    return apiClient.get('/resource');
  },

  /** GET /api/resource/my — Các tệp do chính người dùng tải lên (trang "Nội dung của tôi") */
  getMine() {
    return apiClient.get('/resource/my');
  },

  /** GET /api/resource/{id} — Chi tiết tệp */
  get(id) {
    return apiClient.get(`/resource/${id}`);
  },

  /** POST /api/resource/upload/{bucket} — Tải lên tệp mới */
  upload(file, bucket = 'OFFER') {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post(`/resource/upload/${bucket}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  /** GET /api/resource/{id}/download — Tải xuống tệp */
  download(id) {
    return apiClient.get(`/resource/${id}/download`, { responseType: 'blob' });
  },

  /** DELETE /api/resource/{id} — Xóa tệp */
  delete(id) {
    return apiClient.delete(`/resource/${id}`);
  },
};

export default resourcesApi;
