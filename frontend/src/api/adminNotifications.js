import apiClient from './client';

const adminNotificationsApi = {
  getLatest() {
    return apiClient.get('/admin-notification');
  },

  create(data) {
    return apiClient.post('/admin-notification', data);
  },
};

export default adminNotificationsApi;
