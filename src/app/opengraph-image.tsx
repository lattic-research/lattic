import { ImageResponse } from "next/og";
import { DOT_R, LOGO_DOTS, MARK_BOX } from "@/lib/logo";

export const alt = "Lattic. Do your own research, with a mentor.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture people see when a Lattic link is shared on WhatsApp, Instagram or LinkedIn. */
export default function Image() {
  const k = 430 / MARK_BOX.h;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0c0d10", color: "#f4f1ec", padding: "70px 76px", position: "relative" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 640 }}>
          <div style={{ display: "flex", fontSize: 30, letterSpacing: 12 }}>LATTIC</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 70, lineHeight: 1.06, letterSpacing: -2 }}>Got a question you can&apos;t stop thinking about?</div>
            <div style={{ display: "flex", marginTop: 28, fontSize: 32, lineHeight: 1.35, color: "#cfd0d4" }}>Turn it into real research in 8 weeks, with a mentor.</div>
          </div>
          <div style={{ display: "flex", fontSize: 28, color: "#ffb088" }}>Grades 9 to 12. First cohort free.</div>
        </div>
        {LOGO_DOTS.map(([x, y, o], i) => (
          <div key={i} style={{ position: "absolute", left: 740 + (x - MARK_BOX.x) * k, top: 100 + (y - MARK_BOX.y) * k, width: DOT_R * 2 * k * 1.15, height: DOT_R * 2 * k * 1.15, borderRadius: 99, background: i % 9 === 4 ? "#ffb088" : i % 11 === 6 ? "#b9a8ff" : i % 13 === 9 ? "#7fe0be" : "#f4f1ec", opacity: o }} />
        ))}
      </div>
    ),
    size,
  );
}
