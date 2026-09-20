'use client';

import React, { useState } from 'react';

/** Icon con mắt (đang ẩn mật khẩu → bấm để hiện). */
function EyeIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"></path>
      <circle cx="12" cy="12" r="3"></circle>
    </svg>
  );
}

/** Icon con mắt bị gạch (đang hiện mật khẩu → bấm để ẩn). */
function EyeOffIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"></path>
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"></path>
      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"></path>
      <line x1="1" y1="1" x2="23" y2="23"></line>
    </svg>
  );
}

/**
 * PasswordInput — ô nhập mật khẩu kèm NÚT HIỆN/ẨN mật khẩu.
 *
 * Người dùng bấm nút con mắt để kiểm tra lại mật khẩu đã gõ (đổi giữa type="password"
 * và type="text"). Mỗi ô tự quản lý trạng thái hiện/ẩn riêng.
 *
 * Props:
 *   value, onChange            — controlled input
 *   show                       — (tuỳ chọn) điều khiển từ ngoài; nếu truyền thì bỏ qua state nội bộ
 *   onToggle                   — (tuỳ chọn) callback khi bấm nút
 *   style                      — style cho khung bao (mặc định width 100%)
 *   inputStyle                 — style cho thẻ <input>
 *   ...rest                    — mọi prop khác của <input> (placeholder, required, id, autoComplete…)
 */
export default function PasswordInput({
  value,
  onChange,
  show,
  onToggle,
  style,
  inputStyle,
  disabled = false,
  id,
  placeholder = 'Nhập mật khẩu...',
  ...rest
}) {
  const [internalShow, setInternalShow] = useState(false);
  const isControlled = show != null;
  const visible = isControlled ? show : internalShow;

  const toggle = () => {
    if (!isControlled) setInternalShow(prev => !prev);
    onToggle?.();
  };

  return (
    <div style={{ position: 'relative', width: '100%', ...(style || {}) }}>
      <input
        {...rest}
        id={id}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        style={{
          width: '100%',
          padding: '10px 46px 10px 14px',
          borderRadius: '10px',
          // Không dùng shorthand `border` ở đây: một số trang (login, register…) có
          // onFocus/onBlur gán trực tiếp `style.borderColor` → trộn shorthand với
          // longhand sẽ khiến React cảnh báo và xoá mất màu viền khi focus.
          borderWidth: '1px',
          borderStyle: 'solid',
          borderColor: 'var(--border-subtle)',
          background: 'rgba(255,255,255,0.03)',
          color: 'var(--text-primary)',
          fontSize: '0.9rem',
          outline: 'none',
          boxSizing: 'border-box',
          ...(inputStyle || {}),
        }}
      />
      <button
        type="button"
        onClick={toggle}
        disabled={disabled}
        aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
        aria-pressed={visible}
        title={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
        style={{
          position: 'absolute',
          right: '6px',
          top: '50%',
          transform: 'translateY(-50%)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '34px',
          height: '34px',
          border: 'none',
          borderRadius: '8px',
          background: 'transparent',
          color: visible ? 'var(--primary)' : 'var(--text-muted)',
          cursor: disabled ? 'not-allowed' : 'pointer',
          opacity: disabled ? 0.5 : 1,
        }}
      >
        {visible ? <EyeOffIcon /> : <EyeIcon />}
      </button>
    </div>
  );
}
