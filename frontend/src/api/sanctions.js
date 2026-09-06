import apiClient from './client';

/**
 * Xử phạt người dùng (Sanction).
 * type: WARNING | BAN_TRADE_POST | BAN_MESSAGE | BAN_FORUM_POST | BAN_COMMENT | TEMP_LOCK | DISABLE_ACCOUNT
 */
const sanctionsApi = {
  /** GET /api/sanction?username=&status= — danh sách xử phạt (Moderator/Admin) */
  getAll(username, status) {
    return apiClient.get('/sanction', {
      params: {
        ...(username ? { username } : {}),
        ...(status ? { status } : {}),
      },
    });
  },

  /** POST /api/sanction — áp dụng hình thức xử phạt */
  apply(data) {
    return apiClient.post('/sanction', data);
  },

  /** PUT /api/sanction/{id}/revoke — gỡ bỏ xử phạt */
  revoke(id) {
    return apiClient.put(`/sanction/${id}/revoke`);
  },
};

export default sanctionsApi;
