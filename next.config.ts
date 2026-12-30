import type { NextConfig } from "next";
import { buildSecurityHeaders } from "./src/lib/security/security-headers";

const nextConfig: NextConfig = {
  reactCompiler: true,
  poweredByHeader: false,
  async rewrites() {
    return [{ source: "/admin", destination: "/admin/index.html" }];
  },
  async headers() {
    const isDev = process.env.NODE_ENV !== "production";

    // The content manager loads its script from a CDN, which this policy would block.
    return [{ source: "/((?!admin(?:/|$)).*)", headers: buildSecurityHeaders({ isDev }) }];
  },
};

export default nextConfig;
