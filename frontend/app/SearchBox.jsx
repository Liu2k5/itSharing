'use client';

import React, { useEffect, useState } from 'react';

/**
 * Ô tìm kiếm dùng chung (trade posts + diễn đàn).
 * Controlled: value + onChange.
 */
export default function SearchBox({ value, onChange, placeholder = 'Tìm kiếm...', style }) {
  return (
    <div style={{ position: 'relative', width: '100%', ...style }}>
      <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '0.95rem' }}>🔍</span>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: '100%',
          padding: '10px 14px 10px 38px',
          borderRadius: '12px',
          border: '1px solid var(--border-subtle)',
          background: 'rgba(255,255,255,0.03)',
          color: 'var(--text-primary)',
          fontSize: '0.9rem',
          outline: 'none',
          boxSizing: 'border-box',
        }}
      />
    </div>
  );
}

/** Trả về giá trị đã debounce (tránh gọi API mỗi lần gõ phím). */
export function useDebounced(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}
