import type { NextConfig } from "next";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.1.175", "localhost"],
  // Proxies API calls through this origin so the backend's session cookie lands here, not on the backend's domain.
  async rewrites() {
    if (!API_URL) return [];
    return [
      {
        source: "/api/:path*",
        destination: `${API_URL}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
