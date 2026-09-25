'use client';

import React from 'react';
import Link from 'next/link';

/**
 * Nhắc về quyền lợi "ƯU TIÊN BÀI ĐĂNG THEO KỸ NĂNG" trên các trang danh sách bài đăng:
 *  - Gói TRẢ PHÍ (Bạc/Vàng; nhân viên được coi là Vàng): danh sách được xếp theo số kỹ năng
 *    trùng với hồ sơ của người xem ⇒ hiện dòng xác nhận quyền lợi.
 *  - Gói FREE (hoặc gói trả phí đã hết hạn): danh sách xếp theo bài mới nhất ⇒ hiện gợi ý nâng cấp.
 *
 * `currentUser` lấy từ useAppShell — UserDto đã có packageCode/packageLabel tính theo gói HIỆU LỰC
 * (gói hết hạn ⇒ FREE), nên component này không cần gọi thêm API.
 */
export default function SkillPriorityHint({ currentUser, show = true, style }) {
  if (!show || !currentUser) return null;

  const code = currentUser.packageCode || 'FREE';
  const base = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flexWrap: 'wrap',
    fontSize: '0.8rem',
    lineHeight: 1.6,
    padding: '9px 14px',
    borderRadius: '10px',
    marginBottom: '18px',
    width: 'fit-content',
    maxWidth: '100%',
    color: 'var(--text-secondary)',
  };

  if (code !== 'FREE') {
    return (
      <div style={{
        ...base,
        background: 'rgba(34, 197, 94, 0.08)',
        border: '1px solid rgba(34, 197, 94, 0.25)',
        ...style,
      }}>
        <span>✨</span>
        <span>
          Đang <strong style={{ color: 'var(--success)' }}>ưu tiên bài đăng theo kỹ năng</strong> của bạn
          {' '}(quyền lợi gói {currentUser.packageLabel || code}).
        </span>
      </div>
    );
  }

  return (
    <div style={{
      ...base,
      background: 'rgba(251, 191, 36, 0.07)',
      border: '1px solid rgba(251, 191, 36, 0.25)',
      ...style,
    }}>
      <span>💡</span>
      <span>
        <strong>Gợi ý bài đăng theo kỹ năng</strong> là quyền lợi của gói <strong>Bạc</strong>/<strong>Vàng</strong> —
        danh sách hiện chỉ xếp theo thời gian đăng.{' '}
        <Link href="/membership" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>
          Nâng cấp →
        </Link>
      </span>
    </div>
  );
}
