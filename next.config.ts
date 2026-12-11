import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // content/saved.yaml is read with fs at render time (content/saved.ts);
  // make sure it ships with the profile's server function (ISR revalidation).
  outputFileTracingIncludes: {
    "/": ["./content/saved.yaml"],
  },
};

export default nextConfig;
