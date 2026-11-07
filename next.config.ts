import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Images are resized ahead of time by `npm run images` (scripts/optimize-images.ts),
  // so Next serves them as-is — a static host has no server to resize on request.
  images: { unoptimized: true },
};

export default nextConfig;
