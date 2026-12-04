import { ImageResponse } from "next/og";

export const alt = "MD CARS | Engineered to Move You";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 100px",
          background: "linear-gradient(135deg, #0a0a0b 0%, #151518 60%, #2a0a0a 100%)",
          color: "#f5f5f2",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", position: "absolute", left: 0, top: 0, bottom: 0, width: 14, background: "#e10600" }} />
        <div style={{ display: "flex", position: "absolute", right: -120, top: 120, width: 700, height: 6, background: "#e10600", transform: "rotate(-20deg)" }} />
        <div style={{ display: "flex", position: "absolute", right: -160, top: 190, width: 600, height: 3, background: "#b8bcc4", transform: "rotate(-20deg)" }} />
        <div style={{ display: "flex", position: "absolute", right: -140, top: 240, width: 500, height: 2, background: "#2a2a30", transform: "rotate(-20deg)" }} />

        <div style={{ display: "flex", fontSize: 170, fontWeight: 700, letterSpacing: 4, lineHeight: 1 }}>
          <span>MD</span>
          <span style={{ color: "#e10600", marginLeft: 40 }}>CARS</span>
        </div>
        <div style={{ display: "flex", marginTop: 24, fontSize: 36, letterSpacing: 12, color: "#b8bcc4" }}>
          ENGINEERED TO MOVE YOU
        </div>
        <div style={{ display: "flex", marginTop: 70, fontSize: 24, letterSpacing: 5, color: "#b8bcc4", opacity: 0.7 }}>
          PREMIUM AUTOMOTIVE SALES AND AUCTIONS · NIGERIA
        </div>
      </div>
    ),
    { ...size }
  );
}
