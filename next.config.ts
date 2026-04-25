import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config, { dev }) => {
    // Disable webpack cache to avoid large cache files (like 0.pack) 
    // that exceed Cloudflare's 25MB per-file limit during deployment.
    if (!dev) {
      config.cache = false;
    }
    return config;
  },
};

export default nextConfig;

