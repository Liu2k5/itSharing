'use client';

import React, { useEffect, useState } from 'react';

/** Key lưu lựa chọn giao diện trong localStorage (dùng chung với script ở app/layout.tsx). */
export const THEME_KEY = 'itsharing_theme';

/** Giao diện mặc định của web là TỐI. */
const DEFAULT_THEME = 'dark';

/** Đọc giao diện đang áp dụng trên thẻ <html>. */
function readTheme() {
  if (typeof document === 'undefined') return DEFAULT_THEME;
  return document.documentElement.dataset.theme === 'light' ? 'light' : DEFAULT_THEME;
}

/**
 * ThemeToggle — nút đổi giữa giao diện TỐI (mặc định) và SÁNG.
 *
 * Cách hoạt động:
 *  - Đặt `data-theme="light"` trên thẻ <html>; khối "GIAO DIỆN SÁNG" ở cuối
 *    app/App.css sẽ ghi đè các biến token màu (nền, chữ, viền, badge, sidebar...).
 *  - Lựa chọn được lưu vào localStorage; script nhỏ trong app/layout.tsx áp dụng
 *    lại TRƯỚC khi trang vẽ nên tải lại trang không bị nháy màu.
 *
 * Props:
 *  - `fixed`: hiển thị nổi ở góc phải trên — dùng cho các trang không có AppShell
 *    (ví dụ /login, /register).
 */
export default function ThemeToggle({ fixed = false }) {
  const [theme, setTheme] = useState(DEFAULT_THEME);

  useEffect(() => {
    // Đọc giao diện thật đang áp dụng sau khi mount (giá trị này do script trong
    // layout.tsx hoặc lần chọn trước đó đặt trên <html>).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(readTheme());
  }, []);

  const isLight = theme === 'light';
  const label = isLight ? 'Chuyển sang giao diện tối' : 'Chuyển sang giao diện sáng';

  const toggle = () => {
    const next = isLight ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      /* Trình duyệt chặn localStorage (chế độ riêng tư) → vẫn đổi được trong phiên này */
    }
    setTheme(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className={`theme-toggle${fixed ? ' theme-toggle-fixed' : ''}`}
      title={label}
      aria-label={label}
      aria-pressed={isLight}
    >
      <span className="theme-toggle-icon" aria-hidden="true">{isLight ? '🌙' : '☀️'}</span>
      <span>{isLight ? 'Tối' : 'Sáng'}</span>
    </button>
  );
}
