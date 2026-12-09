import type { NextConfig } from "next";

// Static export for S3 + CloudFront. See docs/SPEC.md §4.1.
// cacheComponents / partialPrefetching are intentionally absent: the Next 16.5
// static-export guide says neither is supported with `output: "export"`.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  experimental: {
    agentFeedback: true,
  },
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
