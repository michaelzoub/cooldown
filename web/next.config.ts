import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Keep `next build` from overwriting a live dev server's Turbopack manifests.
  distDir: process.env.NEXT_DIST_DIR ?? (process.env.NODE_ENV === "development" ? ".next-dev" : ".next"),
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
