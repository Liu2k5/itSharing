/**
 * Tiện ích tạo URL ảnh đại diện / ảnh bìa từ username.
 * Ảnh được lưu dưới dạng Resource (S3) và phục vụ qua endpoint công khai
 *   GET /api/user/{username}/avatar
 *   GET /api/user/{username}/banner
 */

export const avatarUrl = (username) =>
  username ? `/api/user/avatar/${username}` : null;

export const bannerUrl = (username) =>
  username ? `/api/user/banner/${username}` : null;

/** URL tải tệp Resource theo id (dùng cho các tệp đã có ResourceDto) */
export const resourceDownloadUrl = (resource) =>
  resource?.id ? `/api/resource/${resource.id}/download` : null;

export const PLACEHOLDER_AVATAR = 'https://via.placeholder.com/120';
export const PLACEHOLDER_BANNER = 'https://via.placeholder.com/800x200';
export const PLACEHOLDER_SMALL_AVATAR = 'https://via.placeholder.com/40';

/** Render img src cho avatar, tự fallback về placeholder nếu chưa có ảnh */
export const avatarSrc = (username, hasAvatar = true) =>
  username && hasAvatar ? avatarUrl(username) : PLACEHOLDER_AVATAR;

/** Render img src cho banner, tự fallback về placeholder nếu chưa có ảnh */
export const bannerSrc = (username, hasBanner = true) =>
  username && hasBanner ? bannerUrl(username) : PLACEHOLDER_BANNER;
