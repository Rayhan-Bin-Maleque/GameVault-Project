
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",

  // The browser calls /api/... and Next.js passes it to the backend, so no CORS is needed.
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${process.env.BACKEND_URL ?? "http://localhost:4000"}/:path*`,
      },
    ];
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
