import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@fitflix/ui", "@fitflix/auth", "@fitflix/api-client", "@fitflix/validation"],
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: ["@mui/material", "@mui/icons-material"],
  },
};

export default nextConfig;
