import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 支持用环境变量覆盖构建输出目录（默认仍是 .next）；便于隔离构建缓存。
  distDir: process.env.NEXT_DIST_DIR || '.next',
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
