'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

/** Meta (Facebook) Pixel ID của ITSharing. */
const META_PIXEL_ID = '3626727650828792';

/**
 * Meta Pixel — mã theo dõi chuyển đổi/quảng cáo của Meta.
 *
 * Vì sao tách thành component riêng thay vì chèn thẳng <script> vào layout:
 *  - App Router điều hướng phía client nên RootLayout KHÔNG được render lại;
 *    nếu chỉ đặt mã pixel một lần thì sự kiện PageView chỉ bắn ở lần tải đầu.
 *    Component này theo dõi `usePathname()` để bắn PageView cho mỗi trang mới.
 *  - `<Script>` của Next giúp nạp script bên thứ ba không chặn hiển thị trang
 *    (strategy="afterInteractive"): trang vẫn vẽ xong trước rồi mới tải pixel.
 *
 * Lưu ý: mã pixel chuẩn của Meta yêu cầu `id` khi là script nội tuyến để
 * Next.js theo dõi và tối ưu.
 */
export default function MetaPixel() {
  const pathname = usePathname();
  const lastTrackedPath = useRef(null);

  useEffect(() => {
    // Lần tải đầu tiên đã được `fbq('track', 'PageView')` trong đoạn mã bên dưới
    // ghi nhận, nên chỉ bắn cho các lần đổi trang tiếp theo để không đếm trùng.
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

  return (
    <>
      <Script id="meta-pixel" strategy="afterInteractive">
        {`!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${META_PIXEL_ID}');
fbq('track', 'PageView');`}
      </Script>
      <noscript>
        {/* Trình duyệt tắt JavaScript: Meta yêu cầu ảnh 1x1 để vẫn đếm PageView. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height="1"
          width="1"
          style={{ display: 'none' }}
          src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
          alt=""
        />
      </noscript>
    </>
  );
}
