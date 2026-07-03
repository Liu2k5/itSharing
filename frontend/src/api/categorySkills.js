import apiClient from './client';

const categorySkillsApi = {
  // ─── Category ─────────────────────────────────
  /** GET /api/category-skill/category — Danh sách categories */
  getCategories() {
    return apiClient.get('/category-skill/category');
  },

  /** GET /api/category-skill/category/{id} — Category theo id */
  getCategory(id) {
    return apiClient.get(`/category-skill/category/${id}`);
  },

  /** POST /api/category-skill/category — Tạo category */
  createCategory(data) {
    return apiClient.post('/category-skill/category', data);
  },

  /** PUT /api/category-skill/category/{id} — Cập nhật category */
  updateCategory(id, data) {
    return apiClient.put(`/category-skill/category/${id}`, data);
  },

  /** DELETE /api/category-skill/category/{id} — Xóa category */
  deleteCategory(id) {
    return apiClient.delete(`/category-skill/category/${id}`);
  },

  // ─── Skill ────────────────────────────────────
  /** GET /api/category-skill/skill — Danh sách skills */
  getSkills() {
    return apiClient.get('/category-skill/skill');
  },

  /** GET /api/category-skill/skill/{id} — Skill theo id */
  getSkill(id) {
    return apiClient.get(`/category-skill/skill/${id}`);
  },

  /** POST /api/category-skill/skill — Tạo skill */
  createSkill(data) {
    return apiClient.post('/category-skill/skill', data);
  },

  /** PUT /api/category-skill/skill/{id} — Cập nhật skill */
  updateSkill(id, data) {
    return apiClient.put(`/category-skill/skill/${id}`, data);
  },

  /** DELETE /api/category-skill/skill/{id} — Xóa skill */
  deleteSkill(id) {
    return apiClient.delete(`/category-skill/skill/${id}`);
  },
};

export default categorySkillsApi;
