/**
 * Tiện ích tạo URL ảnh đại diện / ảnh bìa từ username.
 * Ảnh được lưu dưới dạng Resource (S3) và phục vụ qua endpoint công khai
 *   GET /api/user/{username}/avatar
 *   GET /api/user/{username}/banner
 */

// Ảnh đại diện MẶC ĐỊNH cho tài khoản chưa đặt ảnh đại diện.
// Tệp nằm trong app/ nên phải import (Next không phục vụ tĩnh ở /avatar.png).
import defaultAvatar from '../app/avatar.png';

export const avatarUrl = (username) =>
  username ? `/api/user/avatar/${username}` : null;

export const bannerUrl = (username) =>
  username ? `/api/user/banner/${username}` : null;

/** URL tải tệp Resource theo id (dùng cho các tệp đã có ResourceDto) */
export const resourceDownloadUrl = (resource) =>
  resource?.id ? `/api/resource/${resource.id}/download` : null;

/** Ảnh đại diện mặc định (app/avatar.png) — dùng khi chưa có ảnh hoặc ảnh bị lỗi */
export const DEFAULT_AVATAR = defaultAvatar?.src || defaultAvatar || null;

export const PLACEHOLDER_AVATAR = DEFAULT_AVATAR;
export const PLACEHOLDER_BANNER = null;
export const PLACEHOLDER_SMALL_AVATAR = DEFAULT_AVATAR;

/** Render img src cho avatar: tài khoản chưa đặt ảnh ⇒ dùng ảnh đại diện mặc định */
export const avatarSrc = (username, hasAvatar = true) =>
  username && hasAvatar ? avatarUrl(username) : PLACEHOLDER_AVATAR;

/** Render img src cho banner, tự fallback về placeholder nếu chưa có ảnh */
export const bannerSrc = (username, hasBanner = true) =>
  username && hasBanner ? bannerUrl(username) : PLACEHOLDER_BANNER;

/**
 * onError dùng chung cho <img> ảnh đại diện: ảnh thật không tải được (tài khoản
 * chưa có ảnh, tệp đã bị xoá, mạng lỗi…) ⇒ thay bằng ảnh đại diện mặc định.
 * Chỉ thay MỘT lần để tránh vòng lặp vô hạn nếu chính ảnh mặc định cũng lỗi.
 */
export const handleAvatarError = (event) => {
  const img = event?.currentTarget;
  if (!img || !PLACEHOLDER_AVATAR) return;
  if (img.dataset.avatarFallback === '1') return;
  img.dataset.avatarFallback = '1';
  img.src = PLACEHOLDER_AVATAR;
};

/** Props tiện dụng cho <img> ảnh đại diện: src + onError đã xử lý fallback */
export const avatarImgProps = (username, hasAvatar = true) => ({
  src: avatarSrc(username, hasAvatar),
  onError: handleAvatarError,
});
