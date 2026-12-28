import type { NextConfig } from "next";
import { buildSecurityHeaders } from "./src/lib/security/security-headers";

const nextConfig: NextConfig = {
  reactCompiler: true,
  poweredByHeader: false,
  async headers() {
    const isDev = process.env.NODE_ENV !== "production";

    return [{ source: "/(.*)", headers: buildSecurityHeaders({ isDev }) }];
  },
};

export default nextConfig;
