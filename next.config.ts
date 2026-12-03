import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Allow the sandbox preview host to load dev assets (HMR, JS, CSS) so the
  // app works when opened through the preview URL, not just on localhost.
  allowedDevOrigins: ["127.0.0.1", "**.trae.ai"],
};

export default nextConfig;
