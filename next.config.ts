import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config, { dev, isServer }) => {
    // Disable webpack cache to avoid large cache files
    if (!dev) {
      config.cache = false;
    }

    // Exclude Node.js-specific modules from the Edge bundle
    if (isServer && config.name === 'edge-server') {
      config.externals = [...(config.externals || []), 'pg', '@prisma/adapter-pg', 'pg-native'];
    }

    return config;
  },
};


export default nextConfig;

