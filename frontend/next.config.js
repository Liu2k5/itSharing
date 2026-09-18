// next.config.js
/** @type {import('next').NextConfig} */
const API_ORIGIN = process.env.INTERNAL_API_URL || 'http://localhost:8080';

const nextConfig = {
  output: 'standalone',
  allowedDevOrigins: ['192.168.1.*', '10.37.141.*'],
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