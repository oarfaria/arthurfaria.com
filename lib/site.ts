// Site-wide metadata defaults. Page-level `openGraph` replaces the layout's
// object instead of merging it, so pages spread these back in.
const PRODUCTION_URL = "https://www.arthurfaria.com";

// Preview deployments resolve og:url/og:image against their own domain so
// links shared from a preview show that preview's content.
export const SITE_URL =
  process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : PRODUCTION_URL;

export const OG_IMAGES = [{ url: "/Profile.jpg", width: 150, height: 150, alt: "Arthur Faria" }];
