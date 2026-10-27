'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

/**
 * Theo dõi PageView khi điều hướng phía client.
 *
 * MÃ CƠ SỞ Meta Pixel (init + PageView đầu tiên) nằm trong `app/layout.tsx` với
 * `<Script strategy="beforeInteractive">` để Next.js chèn vào `<head>` của HTML
 * server trả về — đúng yêu cầu của Meta ("dán mã vào giữa <head> và </head>"),
 * và giúp Meta phát hiện pixel khi quét mã nguồn trang.
 *
 * Vì App Router KHÔNG render lại RootLayout khi đổi trang, nếu chỉ có mã cơ sở thì
 * PageView chỉ được đếm ở lần tải đầu. Component này bắn thêm PageView cho mỗi
 * trang mới (bỏ qua lần đầu để không đếm trùng).
 */
export default function MetaPixel() {
  const pathname = usePathname();
  const lastTrackedPath = useRef(null);

  useEffect(() => {
    // Lần tải đầu tiên đã được `fbq('track', 'PageView')` trong layout ghi nhận.
    if (lastTrackedPath.current === null) {
      lastTrackedPath.current = pathname;
      return;
    }
    if (lastTrackedPath.current === pathname) return;
    lastTrackedPath.current = pathname;

    if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
      window.fbq('track', 'PageView');
    }
  }, [pathname]);

  return null;
}
