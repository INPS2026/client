/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'https://inps-backend.onrender.com/api/:path*', // Added /api/:path* at the end
      },
    ];
  },
};

export default nextConfig;
