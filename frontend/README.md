This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Website chính thức

🌐 **https://itsharing.io.vn**

Cấu hình đã trỏ sẵn về domain này:

| Nơi cấu hình | Giá trị |
|---|---|
| `backend/src/main/resources/application.properties` → `app.frontend.base-url` | `https://itsharing.io.vn` (link xác thực email / đặt lại mật khẩu) |
| `backend/src/main/resources/application.private.properties` → `payos.webhook` | `https://itsharing.io.vn/api/payos/webhook` |
| `frontend/next.config.js` → `allowedDevOrigins` | `itsharing.io.vn`, `*.itsharing.io.vn` |
| API từ browser (`src/api/client.js`) | đường dẫn tương đối `/api` → đi qua chính domain, không phụ thuộc host |
| WebSocket (`app/conversation/page.jsx`) | tự suy ra `wss://itsharing.io.vn/ws` (dev: `http://localhost:8080/ws`) |

### Biến môi trường khi deploy (Docker)

| Biến | Ý nghĩa | Ví dụ |
|---|---|---|
| `INTERNAL_API_URL` | URL nội bộ tới backend (server-side proxy của Next) | `http://backend:8080` |
| `NEXT_PUBLIC_WS_URL` | (tuỳ chọn) địa chỉ WebSocket công khai; để trống thì tự suy ra từ domain | `wss://itsharing.io.vn/ws` |

Reverse proxy (nginx/Cloudflare) cần chuyển tiếp: `/` → frontend `:3000`, `/api/*` → backend `:8080`, `/ws/*` → backend `:8080` (WebSocket, cần header `Upgrade`/`Connection`).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
