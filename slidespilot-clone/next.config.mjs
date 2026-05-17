/** @type {import('next').NextConfig} */
const nextConfig = {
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
