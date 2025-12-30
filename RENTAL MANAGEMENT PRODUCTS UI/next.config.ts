import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: false,

  eslint: {
    ignoreDuringBuilds: true,
  },

  images: {
    remotePatterns: [
      {
        protocol: "http",

        // hostname: process.env.NEXT_PUBLIC_HOSTNAME!,

        hostname: "192.168.1.8",

        port: "5000",

        pathname: "/uploads/**",
      },
    ],
  },

  // turbopack is dev-only; no need to configure for build
};

export default nextConfig;
