import type { NextConfig } from "next";

import { projects } from "./content/projects";

const nextConfig: NextConfig = {
  // content/saved.yaml is read with fs at render time (content/saved.ts) by
  // every route that loads content (the profile's ISR, the dynamic feed);
  // make sure it ships with their server functions.
  outputFileTracingIncludes: {
    "/": ["./content/saved.yaml"],
    "/**": ["./content/saved.yaml"],
    // Only the share images draw text with these; the site's also draws the
    // projects' logos.
    "/opengraph-image": ["./assets/fonts/**", "./public/projects/*/logo.*"],
    "/profile/opengraph-image": ["./assets/fonts/**"],
    "/profile/twitter-image": ["./assets/fonts/**"],
  },
  redirects() {
    return [
      // The post was removed from the profile; the repo is still public.
      { source: "/p/ruby-oop", destination: "https://github.com/oarfaria/ruby-oop", permanent: true },
      { source: "/p/linkai", destination: "https://github.com/oarfaria/linkai", permanent: true },
      // Experiences were reels; now they're posts.
      { source: "/r/:slug(fit-energia|freelancing|pingback)", destination: "/p/:slug", permanent: true },
      // Projects were posts and education a reel; now they're highlights.
      {
        source: `/p/:slug(${projects.map((p) => p.slug).join("|")})`,
        destination: "/stories/projects/:slug",
        permanent: true,
      },
      { source: "/r/puc-minas", destination: "/stories/education", permanent: true },
      // The profile moved to /profile when the mural became the home page;
      // its tabs (?tab=…) follow it, the query carried along.
      { source: "/", has: [{ type: "query", key: "tab" }], destination: "/profile", permanent: true },
    ];
  },
};

export default nextConfig;
