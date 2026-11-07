import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static site: `next build` writes plain HTML/CSS/JS to out/, which any
  // static host (or a single nginx container) can serve. No Node server.
  output: "export",
  // Images are resized ahead of time by `npm run images` (scripts/optimize-images.ts),
  // so Next serves them as-is — a static host has no server to resize on request.
  images: { unoptimized: true },
};

export default nextConfig;
