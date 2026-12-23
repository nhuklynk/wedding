import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Ẩn nút "N" của Next.js khi chạy thử trên máy
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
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
