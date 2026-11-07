import { ImageResponse } from "next/og";
import { getProfile } from "@/lib/content";

export const alt = "Vikas Rana";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  const profile = getProfile();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "center",
          padding: "80px",
          background: "#07090D",
          backgroundImage:
            "radial-gradient(circle at 15% 20%, rgba(105,221,255,0.25), transparent 55%), radial-gradient(circle at 85% 80%, rgba(155,131,255,0.25), transparent 55%)",
        }}
      >
        <div style={{ fontSize: 96, fontWeight: 600, color: "#F4F7FB" }}>
          {profile.headline}
        </div>
        <div style={{ fontSize: 36, color: "#99A4B5", marginTop: 24 }}>
          {profile.tagline}
        </div>
      </div>
    ),
    { ...size },
  );
}
