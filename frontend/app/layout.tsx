import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./App.css";
import MetaPixel from "./MetaPixel";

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
      <body className="min-h-full flex flex-col">
        {/* Áp dụng giao diện đã lưu (localStorage) TRƯỚC khi trang vẽ để tránh nháy màu.
            Giao diện tối là mặc định; chỉ đổi khi người dùng đã chọn "Sáng". */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('itsharing_theme')==='light'){document.documentElement.dataset.theme='light';}}catch(e){}",
          }}
        />
        {/* Meta Pixel: nạp một lần cho toàn site, tự bắn PageView khi đổi trang. */}
        <MetaPixel />
        {children}
      </body>
    </html>
  );
}
