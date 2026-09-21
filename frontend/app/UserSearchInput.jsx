'use client';

import React, { useEffect, useRef, useState } from 'react';
import { userProfileApi } from '../src/api';
import { avatarSrc } from '../src/imageUrls';

/**
 * UserSearchInput — ô nhập TÊN ĐĂNG NHẬP có GỢI Ý (typeahead).
 *
 * Khi người dùng gõ, component gọi `GET /api/user/search?q=…` và hiển thị danh sách
 * `@username (Họ tên)` để chọn — dùng cho ô "thêm thành viên dự án" và các ô nhập
 * thành viên trong trang Trò chuyện.
 *
 * Props:
 *   value            - string  giá trị ô nhập (controlled)
 *   onChange         - func    (newValue) => void — luôn gọi như input thường
 *   onSelect         - func    (user) => void — gọi thêm khi người dùng chọn 1 gợi ý
 *   multiple         - bool    true: nối thêm "username, " vào giá trị (danh sách nhiều người)
 *   excludeUsernames - array   các username không cần gợi ý (vd: thành viên đã có)
 *   minChars         - number  số ký tự tối thiểu để bắt đầu gợi ý (mặc định 1)
 *   limit            - number  số gợi ý tối đa (mặc định 8)
 *   placeholder      - string
 *   style / inputStyle - object style cho ô nhập (giữ tương thích với style inline cũ)
 *   dropdownStyle    - object style ghi đè cho khung gợi ý
 *   disabled, required, autoFocus, id, className …
 *
 * Ghi chú kỹ thuật:
 *  - KHÔNG đọc đồng hồ trong thân render (tránh lỗi lint `react-hooks/purity`).
 *  - Việc gọi API được debounce trong useEffect + setTimeout nên không setState đồng bộ
 *    trong effect.
 */
export default function UserSearchInput({
  value = '',
  onChange,
  onSelect,
  multiple = false,
  excludeUsernames = [],
  minChars = 1,
  limit = 8,
  placeholder = 'Tên đăng nhập...',
  style,
  inputStyle,
  dropdownStyle,
  disabled = false,
  required = false,
  id,
  autoFocus = false,
}) {
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState(null);
  /** Từ khoá đã dùng để tìm — gõ tới đâu gợi ý tới đó. */
  const [lastQuery, setLastQuery] = useState('');
  const wrapperRef = useRef(null);
  /**
   * Từ khoá vừa được CHỌN từ gợi ý — dùng để không tự mở lại dropdown ngay sau khi chọn
   * (tránh che mất ô nhập khi người dùng đã chọn xong). Dùng ref vì effect cần giá trị mới nhất.
   */
  const suppressRef = useRef(null);

  /**
   * Từ khoá để tìm = phần đang gõ của "mục cuối" trong ô nhập.
   * Với `multiple` (danh sách "a, b, c") chỉ tìm theo phần sau dấu phẩy cuối cùng.
   */
  const term = (() => {
    const raw = value || '';
    const part = multiple ? raw.slice(raw.lastIndexOf(',') + 1) : raw;
    return part.trim();
  })();

  // Debounce + gọi API gợi ý
  // LƯU Ý: chỉ phụ thuộc các giá trị NGUYÊN THUỶ (không phụ thuộc mảng props) để tránh
  // vòng lặp fetch → setState → render. Việc loại trừ `excludeUsernames` làm lúc render.
  useEffect(() => {
    if (disabled || term.length < minChars) {
      return undefined;
    }
    let cancelled = false;
    const timer = setTimeout(() => {
      setSearching(true);
      setError(null);
      userProfileApi.searchUsers(term, limit)
        .then(res => {
          if (cancelled) return;
          setSuggestions(Array.isArray(res.data) ? res.data : []);
          setLastQuery(term);
          setActiveIndex(-1);
          // không mở lại dropdown nếu từ khoá này vừa được chọn từ gợi ý
          setOpen(suppressRef.current !== term);
        })
        .catch(err => {
          if (cancelled) return;
          setSuggestions([]);
          setError(err.response?.data?.message || err.message);
          setOpen(false);
        })
        .finally(() => { if (!cancelled) setSearching(false); });
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [term, limit, minChars, disabled]);

  /** Ẩn gợi ý khi bấm ra ngoài ô nhập. */
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  /** Bỏ các username không cần gợi ý: thành viên đã có + (chế độ nhiều người) người đã chọn. */
  const alreadyPicked = multiple
    // chỉ tính các mục ĐÃ hoàn thành (bỏ phần đang gõ sau dấu phẩy cuối)
    ? (value || '').split(',').slice(0, -1).map(s => s.trim().toLowerCase()).filter(Boolean)
    : [];
  const excluded = new Set([
    ...(excludeUsernames || []).map(u => (u || '').toLowerCase()),
    ...alreadyPicked,
  ]);
  const visibleSuggestions = suggestions.filter(u => !excluded.has((u.username || '').toLowerCase()));

  const showDropdown = open && term.length >= minChars && (
    visibleSuggestions.length > 0
    || (searching && lastQuery !== term)
    || Boolean(error)
    // đã tìm xong nhưng API không có ai khớp → hiện dòng "Không tìm thấy"
    || (suggestions.length === 0 && lastQuery === term)
  );

  /** Đóng dropdown ngay sau khi chọn và ghi nhớ từ khoá vừa chọn. */
  const closeAfterChoose = (username) => {
    suppressRef.current = username;
    setOpen(false);
    setActiveIndex(-1);
  };

  const choose = (user) => {
    const username = user?.username || '';
    if (!username) return;
    if (multiple) {
      const raw = value || '';
      const head = raw.slice(0, raw.lastIndexOf(',') + 1); // giữ nguyên phần đã nhập trước đó
      onChange?.(`${head}${head ? ' ' : ''}${username}, `);
    } else {
      onChange?.(username);
    }
    onSelect?.(user);
    closeAfterChoose(username);
  };

  const handleKeyDown = (event) => {
    if (!showDropdown || visibleSuggestions.length === 0) {
      if (event.key === 'Escape') setOpen(false);
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex(prev => (prev + 1) % visibleSuggestions.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex(prev => (prev <= 0 ? visibleSuggestions.length - 1 : prev - 1));
    } else if (event.key === 'Enter') {
      if (activeIndex >= 0) {
        event.preventDefault();
        choose(visibleSuggestions[activeIndex]);
      } else {
        setOpen(false);
      }
    } else if (event.key === 'Escape') {
      setOpen(false);
    }
  };

  const boxStyle = {
    width: '100%',
    padding: '10px 14px',
    borderRadius: '10px',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'var(--border-subtle)',
    background: 'rgba(255,255,255,0.03)',
    color: 'var(--text-primary)',
    fontSize: '0.9rem',
    outline: 'none',
    boxSizing: 'border-box',
    ...(style || {}),
    ...(inputStyle || {}),
  };

  return (
    <div ref={wrapperRef} style={{ position: 'relative', width: '100%' }}>
      <input
        id={id}
        type="text"
        autoComplete="off"
        autoFocus={autoFocus}
        disabled={disabled}
        required={required}
        placeholder={placeholder}
        value={value}
        onChange={(e) => { suppressRef.current = null; onChange?.(e.target.value); setOpen(true); }}
        onFocus={() => { if (suggestions.length > 0) setOpen(true); }}
        onKeyDown={handleKeyDown}
        style={boxStyle}
      />

      {showDropdown && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            right: 0,
            zIndex: 60,
            maxHeight: '260px',
            overflowY: 'auto',
            background: 'var(--bg-surface, #131a2a)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '10px',
            boxShadow: '0 12px 30px rgba(0,0,0,0.35)',
            padding: '4px',
            ...(dropdownStyle || {}),
          }}
        >
          {visibleSuggestions.map((user, index) => (
            <button
              type="button"
              key={user.username}
              // giữ focus ở ô nhập để không mất sự kiện click
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(user)}
              onMouseEnter={() => setActiveIndex(index)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                width: '100%',
                textAlign: 'left',
                padding: '8px 10px',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                background: index === activeIndex ? 'rgba(99,102,241,0.15)' : 'transparent',
                color: 'var(--text-primary)',
              }}
            >
              {user.hasAvatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarSrc(user.username, true)}
                  alt=""
                  style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0, background: 'rgba(255,255,255,0.06)' }}
                  onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }}
                />
              ) : (
                <span style={{
                  width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0,
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  background: 'rgba(99,102,241,0.18)', color: 'var(--primary)',
                  fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase',
                }}>
                  {(user.fullname || user.username || '?').trim().charAt(0)}
                </span>
              )}
              <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>@{user.username}</span>
                {user.fullname && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user.fullname}
                  </span>
                )}
              </span>
            </button>
          ))}

          {suggestions.length === 0 && !searching && !error && (
            <div style={{ padding: '10px 12px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Không tìm thấy người dùng khớp &quot;{term}&quot;.
            </div>
          )}
          {error && (
            <div style={{ padding: '10px 12px', fontSize: '0.8rem', color: 'var(--error, #ef4444)' }}>
              Lỗi tìm người dùng: {error}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
