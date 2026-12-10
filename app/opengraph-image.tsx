import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";

export const alt = "yesitshere — Lost things. Found people.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background:
            "radial-gradient(900px 600px at 85% 0%, #dcefe3 0%, transparent 60%), radial-gradient(700px 500px at 0% 100%, #f7e6cd 0%, transparent 55%), #f8f6f0",
          fontFamily: "sans-serif",
          color: "#17211b",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 18,
              background: "linear-gradient(135deg,#2aa467,#145f3d)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 34,
              fontWeight: 700,
              color: "#ffffff",
            }}
          >
            y
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 30, fontWeight: 700, letterSpacing: -1 }}>yesitshere</div>
            <div style={{ display: "flex", fontSize: 15, letterSpacing: 3, color: "#788173" }}>
              {SITE.tagline.toUpperCase()}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 84, fontWeight: 700, letterSpacing: -3, lineHeight: 1.02 }}>
            <div style={{ display: "flex" }}>Lost things.</div>
            <div style={{ display: "flex", color: "#1c7a4f" }}>Found people.</div>
          </div>
          <div style={{ display: "flex", fontSize: 27, color: "#445147", maxWidth: 880, lineHeight: 1.4 }}>
            A neighbourhood lost and found with smart matches, private ownership checks and a two-agent proof room.
          </div>
        </div>

        <div style={{ display: "flex", gap: 14 }}>
          {["No sign-up", "Bring your own key", "Proof stays private"].map((chip) => (
            <div
              key={chip}
              style={{
                display: "flex",
                alignItems: "center",
                padding: "12px 22px",
                borderRadius: 999,
                background: "#ffffff",
                border: "1px solid #e7e3d8",
                fontSize: 22,
                color: "#445147",
              }}
            >
              {chip}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
