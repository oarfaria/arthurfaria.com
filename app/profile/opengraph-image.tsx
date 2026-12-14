import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";
import { AF_PATH, BRAND_INK } from "@/lib/brand";
import { PROFILE_OG_ALT } from "@/lib/site";

export const alt = PROFILE_OG_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";


const MUTED = "#A8B3BE";
const IG_GRADIENT = "linear-gradient(45deg, #f9ce34, #ee2a7b, #6228d7)";

// The profile's share card (WhatsApp, X, LinkedIn…): the "af" mark in a
// story ring, handle, name, headline and the address.
export default async function OpengraphImage() {
  // Read per call (the image is prerendered at build, so this runs once):
  // a failed read surfaces here instead of as a cached module rejection.
  const [black, regular] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/Roboto-Black.ttf")),
    readFile(join(process.cwd(), "assets/fonts/Roboto-Regular.ttf")),
  ]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 88px",
          background: BRAND_INK,
          color: "#FFFFFF",
          fontFamily: "Roboto",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 64 }}>
          <div style={{ display: "flex", width: 300, height: 300, borderRadius: 150, padding: 8, background: IG_GRADIENT }}>
            <div style={{ display: "flex", flex: 1, borderRadius: 150, padding: 8, background: BRAND_INK }}>
              <div style={{ display: "flex", flex: 1, borderRadius: 150, background: "#FFFFFF", alignItems: "center", justifyContent: "center" }}>
                <svg width="268" height="268" viewBox="0 0 64 64">
                  <path d={AF_PATH} fill={BRAND_INK} />
                </svg>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span style={{ fontSize: 60, fontWeight: 900, letterSpacing: -1.5 }}>{profile.username}</span>
              <svg width="36" height="36" viewBox="0 0 24 24">
                <path d="M12 1.5l2.6 1.9 3.2-.1 1 3.1 2.6 1.9-1 3.1 1 3.1-2.6 1.9-1 3.1-3.2-.1L12 22.5l-2.6-1.9-3.2.1-1-3.1-2.6-1.9 1-3.1-1-3.1 2.6-1.9 1-3.1 3.2.1z" fill="#0095F6" />
                <path d="M7.5 12.2l3 3 6-6.2" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <span style={{ fontSize: 32, fontWeight: 900 }}>
              {profile.name} · {profile.headline}
            </span>
            <span style={{ fontSize: 28, fontWeight: 400, color: MUTED }}>Something in between breaking and building things</span>
            <div style={{ display: "flex", gap: 36, marginTop: 8, fontSize: 24 }}>
              <span style={{ display: "flex", gap: 8 }}>
                <span style={{ fontWeight: 900 }}>{profile.yearsOfExperience}</span>
                <span style={{ color: MUTED }}>yrs exp</span>
              </span>
              <span style={{ display: "flex", gap: 8 }}>
                <span style={{ fontWeight: 900 }}>{profile.degree}</span>
                <span style={{ color: MUTED }}>degree</span>
              </span>
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: "1px solid #232A31", paddingTop: 28 }}>
          <span style={{ fontSize: 28, fontWeight: 900 }}>arthurfaria.com</span>
          <span style={{ fontSize: 24, color: MUTED }}>{profile.xHandle} on X</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Roboto", data: black, weight: 900, style: "normal" },
        { name: "Roboto", data: regular, weight: 400, style: "normal" },
      ],
    },
  );
}
