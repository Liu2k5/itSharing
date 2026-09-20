import apiClient from './client';

/**
 * API Quản lý File Storage (S3 / Cloudflare R2).
 *
 * LƯU Ý: các endpoint này yêu cầu quyền FILE_STORAGE nên BẮT BUỘC phải đi qua
 * apiClient (axios) để interceptor gắn JWT token vào header Authorization.
 * Dùng `fetch()` trực tiếp sẽ trả về HTTP 401.
 */
const fileStorageApi = {
  /** GET /api/file-storage/buckets — danh sách bucket có sẵn */
  getBuckets() {
    return apiClient.get('/file-storage/buckets');
  },

  /** GET /api/file-storage/{bucket} — liệt kê object trong bucket */
  listObjects(bucket) {
    return apiClient.get(`/file-storage/${bucket}`);
  },

  /** DELETE /api/file-storage/{bucket}/{key} — xóa object khỏi S3 */
  deleteObject(bucket, key) {
    return apiClient.delete(`/file-storage/${bucket}/${encodeURIComponent(key)}`);
  },
};

export default fileStorageApi;
