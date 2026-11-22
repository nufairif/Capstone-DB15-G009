/** @type {import('next').NextConfig} */
const backendInternalUrl = (process.env.BACKEND_INTERNAL_URL || '').replace(/\/+$/, '');

const nextConfig = {
  reactStrictMode: false,
  allowedDevOrigins: ['fullstack.localhost', '*.localhost'],
  async rewrites() {
    if (!backendInternalUrl) return [];
    return [
      {
        source: '/api/:path*',
        destination: `${backendInternalUrl}/api/:path*`,
      },
      {
        source: '/health',
        destination: `${backendInternalUrl}/health`,
      },
    ];
  },
};

export default nextConfig;

