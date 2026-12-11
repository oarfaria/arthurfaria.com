import { ImageResponse } from "next/og";
import { AF_PATH, BRAND_INK } from "@/lib/brand";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Home-screen icon: the favicon's "af" on white, full bleed (iOS rounds it).
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#FFFFFF" }}>
        <svg width="180" height="180" viewBox="7 7 50 50">
          <path d={AF_PATH} fill={BRAND_INK} />
        </svg>
      </div>
    ),
    size,
  );
}
