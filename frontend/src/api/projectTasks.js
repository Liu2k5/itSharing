import apiClient from './client';

/**
 * API cho ProjectTask (công việc dự án) & theo dõi tiến độ.
 */
const projectTasksApi = {
  /** GET /api/project-task/{id} — Chi tiết một công việc */
  get(id) {
    return apiClient.get(`/project-task/${id}`);
  },

  /** POST /api/project-task — Thêm công việc mới (chủ dự án) */
  create(data) {
    return apiClient.post('/project-task', data);
  },

  /** PUT /api/project-task/{id} — Cập nhật công việc (chủ dự án) */
  update(id, data) {
    return apiClient.put(`/project-task/${id}`, data);
  },

  /** DELETE /api/project-task/{id} — Xóa công việc (chủ dự án) */
  remove(id) {
    return apiClient.delete(`/project-task/${id}`);
  },

  /** GET /api/project-task/{id}/next-statuses — Các trạng thái có thể chuyển tới */
  getNextStatuses(id) {
    return apiClient.get(`/project-task/${id}/next-statuses`);
  },

  /** PUT /api/project-task/{id}/status — Cập nhật trạng thái */
  updateStatus(id, status) {
    return apiClient.put(`/project-task/${id}/status`, { status });
  },
};

export default projectTasksApi;
