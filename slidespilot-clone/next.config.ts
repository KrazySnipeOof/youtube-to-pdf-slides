/**
 * Next.js 14.2 does not load `next.config.ts` — the active config is `next.config.mjs`.
 * This file is kept so the repo matches the requested layout; keep both files in sync.
 */
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["pdf-parse", "bullmq", "ioredis"],
  },
  async rewrites() {
    const pyBackend = process.env.PY_BACKEND_URL || "http://127.0.0.1:5001";
    return [
      {
        source: "/download/:path*",
        destination: `${pyBackend}/download/:path*`,
      },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "oaidalleapiprodscus.blob.core.windows.net", pathname: "/**" },
    ],
  },
};

export default nextConfig;
