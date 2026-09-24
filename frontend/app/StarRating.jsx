'use client';

import React, { useState } from 'react';

/** Nhãn mô tả số sao (dùng chung cho mọi nơi hiển thị đánh giá). */
export const RATING_LABELS = ['', 'Rất tệ', 'Tệ', 'Bình thường', 'Tốt', 'Tuyệt vời'];
export const ratingLabel = (value) => RATING_LABELS[value] || '';
const STAR_COLOR = '#fbbf24';
const STAR_EMPTY_COLOR = 'rgba(255,255,255,0.18)';

/**
 * Hiển thị 5 ngôi sao (chỉ đọc) theo điểm trung bình / số sao đã cho.
 * Làm tròn tới ngôi sao gần nhất để hiển thị.
 */
export function Stars({ value = 0, size = 18, gap = '2px', title }) {
  const filled = Math.round(Number(value) || 0);
  return (
    <span
      title={title}
      style={{ display: 'inline-flex', gap, lineHeight: 1, fontSize: `${size}px`, verticalAlign: 'middle' }}
    >
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} style={{ color: i <= filled ? STAR_COLOR : STAR_EMPTY_COLOR }}>★</span>
      ))}
    </span>
  );
}

/** Chọn số sao 1–5 (bấm để chọn, có hiệu ứng hover + nhãn mô tả). */
export function StarPicker({ value = 0, onChange, size = 30, disabled = false }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value || 0;
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
      {[1, 2, 3, 4, 5].map(i => (
        <button
          key={i}
          type="button"
          disabled={disabled}
          aria-label={`${i} sao`}
          onMouseEnter={() => !disabled && setHover(i)}
          onMouseLeave={() => !disabled && setHover(0)}
          onClick={() => !disabled && onChange && onChange(i)}
          style={{
            background: 'transparent',
            border: 'none',
            padding: '2px',
            fontSize: `${size}px`,
            lineHeight: 1,
            cursor: disabled ? 'default' : 'pointer',
            color: i <= shown ? STAR_COLOR : 'rgba(255,255,255,0.22)',
            transition: 'color 0.15s',
          }}
        >
          ★
        </button>
      ))}
      {shown > 0 && (
        <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginLeft: '6px' }}>
          {ratingLabel(shown)}
        </span>
      )}
    </div>
  );
}

export default Stars;
