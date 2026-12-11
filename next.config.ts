import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // content/saved.yaml is read with fs at render time (content/saved.ts) by
  // every route that loads content (the profile's ISR, the dynamic feed);
  // make sure it ships with their server functions.
  outputFileTracingIncludes: {
    "/": ["./content/saved.yaml"],
    "/**": ["./content/saved.yaml"],
    // Only the share image draws text with these.
    "/opengraph-image": ["./assets/fonts/**"],
  },
};

export default nextConfig;
