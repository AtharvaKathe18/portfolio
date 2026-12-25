import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/matchday/:asset",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
      {
        source: "/matchday/basis-v1/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      ...["athlete-opt-v1.glb", "turf-color-v1.ktx2", "turf-normal-v1.ktx2", "turf-roughness-v1.ktx2"].map(asset => ({
        source: `/matchday/${asset}`,
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      })),
    ];
  },
  // TODO (V3): Add internationalization (i18n) support.
};

export default nextConfig;
