import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // The postgres.js driver is a server-only Node package; keep it out of
  // the bundler's graph (required for Turbopack builds).
  serverExternalPackages: ["postgres"],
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