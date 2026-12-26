import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    // The old site had one page per tool.
    return [{ source: "/tools/:slug", destination: "/ai-work", permanent: false }];
  },
};

export default nextConfig;
