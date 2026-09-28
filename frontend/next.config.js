// next.config.js
/** @type {import('next').NextConfig} */
const API_ORIGIN = process.env.INTERNAL_API_URL || 'https://api.itsharing.io.vn';

const nextConfig = {
  output: 'standalone',
  // Domain thật của dự án + dải IP nội bộ khi dev trên LAN
  allowedDevOrigins: ['itsharing.io.vn', '*.itsharing.io.vn', '192.168.1.*', '10.37.141.*'],
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${API_ORIGIN}/api/:path*`,
      },
    ];
  },
};

module.exports = nextConfig;