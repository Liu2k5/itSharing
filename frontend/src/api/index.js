/**
 * API Service Layer — ITSharing Frontend
 *
 * Centralized module for all backend API calls.
 * Usage: import { authApi, tradePostsApi, ... } from '@/api';
 */

export { default as authApi } from './auth';
export { default as userManagementApi } from './userManagement';
export { default as tradePostsApi } from './tradePosts';
export { default as tradesApi } from './trades';
export { default as applicationsApi } from './applications';
export { default as tasksApi } from './tasks';
export { default as reviewsApi } from './reviews';
export { default as memberReviewsApi } from './memberReviews';
export { default as evidenceApi } from './evidence';
export { default as notificationsApi } from './notifications';
export { default as adminNotificationsApi } from './adminNotifications';
export { default as reportsApi } from './reports';
export { default as sanctionsApi } from './sanctions';
export { default as dashboardStatsApi } from './dashboardStats';
export { default as publicStatsApi } from './publicStats';
export { default as rolePermissionsApi } from './rolePermissions';
export { default as categorySkillsApi } from './categorySkills';
export { default as userProfileApi } from './userProfile';
export { default as conversationsApi } from './conversations';
export { default as projectsApi } from './projects';
export { default as projectTasksApi } from './projectTasks';
export { default as resourcesApi } from './resources';
export { default as banksApi } from './banks';
export { default as paymentApi } from './payment';
export { default as membershipApi } from './membership';
export { default as fileStorageApi } from './fileStorage';
export { default as forumApi } from './forum';
export { default as apiClient } from './client';
