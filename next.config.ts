import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // native / file-reading packages stay outside the bundle
  serverExternalPackages: ['sharp', 'pdfkit', 'pg', '@prisma/adapter-pg', 'nodemailer'],
  experimental: {
    // reels + screenshots are uploaded through API routes / proxy
    proxyClientMaxBodySize: '120mb',
  },
};

export default nextConfig;
