import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./App.css";
import MetaPixel from "./MetaPixel";

/** Meta (Facebook) Pixel ID của ITSharing. */
const META_PIXEL_ID = "3626727650828792";

/**
 * MÃ CƠ SỞ Meta Pixel.
 * Đặt trong <head> của root layout để mã có mặt trong HTML do server trả về — đúng
 * yêu cầu của Meta và giúp Meta phát hiện pixel khi quét mã nguồn trang. Cài một lần
 * trong root layout ⇒ áp dụng cho MỌI trang.
 */
const META_PIXEL_SNIPPET = `!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${META_PIXEL_ID}');
fbq('track', 'PageView');`;

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** Địa chỉ website chính thức của dự án. */
const SITE_URL = "https://itsharing.io.vn";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "ITSharing — Nền tảng chia sẻ & giao dịch dịch vụ IT",
  description:
    "ITSharing kết nối cộng đồng IT: đăng nhu cầu/cung cấp dịch vụ (khảo sát, tài nguyên, hỗ trợ, tư vấn, hợp tác), quản lý giao dịch theo luồng nghiệp vụ, thanh toán chuyển khoản qua VietQR.",
  keywords: ["ITSharing", "giao dịch IT", "khảo sát", "tài nguyên", "hỗ trợ kỹ thuật", "tư vấn", "hợp tác"],
  alternates: { canonical: SITE_URL },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "ITSharing",
    title: "ITSharing — Nền tảng chia sẻ & giao dịch dịch vụ IT",
    description:
      "Đăng nhu cầu hoặc cung cấp dịch vụ IT, theo dõi tiến độ giao dịch, thanh toán an toàn qua VietQR.",
    locale: "vi_VN",
  },
  twitter: {
    card: "summary",
    title: "ITSharing — Nền tảng chia sẻ & giao dịch dịch vụ IT",
    description:
      "Đăng nhu cầu hoặc cung cấp dịch vụ IT, theo dõi tiến độ giao dịch, thanh toán an toàn qua VietQR.",
  },
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* Meta Pixel: script nội tuyến nằm trong <head> của HTML server trả về. */}
        <script
          id="meta-pixel"
          dangerouslySetInnerHTML={{ __html: META_PIXEL_SNIPPET }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        {/* Áp dụng giao diện đã lưu (localStorage) TRƯỚC khi trang vẽ để tránh nháy màu.
            Giao diện tối là mặc định; chỉ đổi khi người dùng đã chọn "Sáng". */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('itsharing_theme')==='light'){document.documentElement.dataset.theme='light';}}catch(e){}",
          }}
        />

        {/* MÃ CƠ SỞ Meta Pixel đã đặt trong <head> ở trên (script nội tuyến).
            Dưới đây chỉ còn ảnh dự phòng cho trình duyệt tắt JavaScript. */}
        <noscript>
          {/* Trình duyệt tắt JavaScript: Meta vẫn đếm PageView bằng ảnh 1x1. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
            alt=""
          />
        </noscript>

        {/* Chỉ theo dõi PageView khi điều hướng phía client (App Router không remount layout). */}
        <MetaPixel />
        {children}
      </body>
    </html>
  );
}
