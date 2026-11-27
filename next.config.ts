import type { NextConfig } from "next";

const config: NextConfig = {
  ...(process.env.PORTFOLIO_STATIC_EXPORT === "1" ? { output: "export" } : {}),
  trailingSlash: true,
  reactStrictMode: true,
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
};
export default config;
