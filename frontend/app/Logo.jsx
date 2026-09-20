'use client';

import React from 'react';
import logoPng from './logo.png';

/**
 * Logo — logo chính thức của ITSharing (ảnh `frontend/app/logo.png`).
 *
 * Ảnh gốc là file VUÔNG, nền trắng, phần chữ "itSharing" nằm ở dải giữa.
 * Component đặt ảnh trong khung bo góc nền trắng để logo hiển thị rõ trên nền tối:
 *  - `width`  : chiều rộng khung
 *  - `height` : chiều cao khung; nếu nhỏ hơn `width` thì ảnh vuông được vẽ đúng
 *               bằng chiều rộng khung rồi bị cắt theo chiều dọc ⇒ chỉ còn dải chữ,
 *               tránh khoảng trắng thừa của ảnh gốc.
 *
 * Ảnh được import qua Next.js (đường dẫn có hash) nên không cần copy sang `public/`.
 */
export default function Logo({
  width = 40,
  height,
  style,
  imgStyle,
  title = 'ITSharing',
  alt = 'ITSharing logo',
}) {
  const h = height == null ? width : height;
  const cropped = h < width;

  return (
    <span
      title={title}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxSizing: 'border-box',
        borderRadius: Math.round(Math.min(width, h) * 0.24),
        background: '#ffffff',
        overflow: 'hidden',
        flexShrink: 0,
        width,
        height: h,
        ...(style || {}),
      }}
    >
      {/* dùng thẻ img thường (không dùng next/image) để giữ logo sắc nét với kích thước tuỳ biến */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={logoPng.src}
        alt={alt}
        style={{
          width: cropped ? width : '100%',
          height: cropped ? width : '100%',
          objectFit: 'contain',
          display: 'block',
          flexShrink: 0,
          ...(imgStyle || {}),
        }}
      />
    </span>
  );
}
