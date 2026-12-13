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
  redirects() {
    return [
      // The post was removed from the profile; the repo is still public.
      { source: "/p/ruby-oop", destination: "https://github.com/oarfaria/ruby-oop", permanent: true },
      { source: "/p/linkai", destination: "https://github.com/oarfaria/linkai", permanent: true },
      // Experiences were reels; now they're posts.
      { source: "/r/:slug(fit-energia|freelancing|pingback)", destination: "/p/:slug", permanent: true },
    ];
  },
};

export default nextConfig;
