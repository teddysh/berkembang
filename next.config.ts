import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Vercel optimization - no standalone output needed
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'via.placeholder.com',
      },
      {
        protocol: 'https',
        hostname: '*.unsplash.com',
      },
    ],
  },
  allowedDevOrigins: [
    'preview-chat-ace8373b-5dc5-4735-9852-08632a823cd9.space.z.ai',
    '.space.z.ai',
  ],
};

export default nextConfig;
