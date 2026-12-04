import { ImageResponse } from "next/og";
import { getVehicleBySlug } from "@/lib/data/vehicles";
import { formatNaira, formatMileage, conditionLabel } from "@/lib/utilities/format";

export const alt = "MD CARS vehicle listing";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const v = getVehicleBySlug(slug);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "60px 90px",
          background: "linear-gradient(135deg, #0a0a0b 0%, #151518 65%, #2a0a0a 100%)",
          color: "#f5f5f2",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", position: "absolute", left: 0, top: 0, bottom: 0, width: 14, background: "#e10600" }} />

        <div style={{ display: "flex", fontSize: 44, fontWeight: 700, letterSpacing: 3 }}>
          <span>MD</span>
          <span style={{ color: "#e10600", marginLeft: 14 }}>CARS</span>
        </div>

        {v ? (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 28, letterSpacing: 8, color: "#e10600" }}>
              {conditionLabel[v.condition].toUpperCase()}
            </div>
            <div style={{ display: "flex", marginTop: 14, fontSize: 84, fontWeight: 700, lineHeight: 1.05 }}>
              {v.title}
            </div>
            <div style={{ display: "flex", marginTop: 22, fontSize: 88, fontWeight: 700, color: "#e10600" }}>
              {formatNaira(v.price)}
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", fontSize: 80, fontWeight: 700 }}>Vehicle not found</div>
        )}

        <div style={{ display: "flex", fontSize: 26, letterSpacing: 4, color: "#b8bcc4" }}>
          {v ? `${formatMileage(v.mileage)}  ·  ${v.transmission}  ·  ${v.fuelType}  ·  ${v.location.city}` : "ENGINEERED TO MOVE YOU"}
        </div>
      </div>
    ),
    { ...size }
  );
}
