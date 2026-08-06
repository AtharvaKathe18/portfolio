import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  // TODO (V2): Add security headers, caching strategies, and CDN configuration.
  // TODO (V3): Add internationalization (i18n) support.
};

export default nextConfig;