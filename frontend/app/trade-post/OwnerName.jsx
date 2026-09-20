'use client';

import React from 'react';

/**
 * OwnerName — hiển thị tên chủ bài đăng ở các trang /trade-post.
 *
 * Quy ước: CHỈ hiển thị dưới dạng thẻ <a> (liên kết tới hồ sơ thành viên) khi
 * người xem ĐÃ ĐĂNG NHẬP. Khách chưa đăng nhập chỉ thấy tên dạng văn bản, tránh
 * dẫn tới trang hồ sơ yêu cầu xác thực.
 *
 * Props:
 *   username    - string  (bắt buộc) tên đăng nhập của chủ bài
 *   fullName    - string  (tuỳ chọn) họ tên hiển thị kèm trong ngoặc
 *   currentUser - object  user hiện tại (undefined/null nếu là khách)
 *   loadingUser - bool    đang tải thông tin user → chưa quyết định được, hiển thị văn bản
 *   prefix      - string  ký tự đứng trước tên, mặc định '👤 @'
 *   style       - object  style ghi đè cho cả link lẫn văn bản
 *   fullNameStyle - object style ghi đè cho phần họ tên
 */
export default function OwnerName({
  username,
  fullName,
  currentUser,
  loadingUser = false,
  prefix = '👤 @',
  style,
  fullNameStyle,
}) {
  if (!username) return null;

  const canViewProfile = Boolean(currentUser) && !loadingUser;
  const nameStyle = {
    color: 'var(--primary)',
    textDecoration: 'none',
    fontWeight: 500,
    ...(style || {}),
  };

  return (
    <>
      {canViewProfile ? (
        <a
          href={`/member/${username}`}
          style={nameStyle}
          title={`Xem hồ sơ của ${username}`}
        >
          {prefix}{username}
        </a>
      ) : (
        <span style={nameStyle} title="Đăng nhập để xem hồ sơ thành viên">
          {prefix}{username}
        </span>
      )}
      {fullName && (
        <span style={{ color: 'var(--text-muted)', marginLeft: '6px', ...(fullNameStyle || {}) }}>
          ({fullName})
        </span>
      )}
    </>
  );
}
