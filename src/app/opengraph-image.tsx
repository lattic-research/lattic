import { ImageResponse } from "next/og";
import { DOT_R, FULL_BOX, LOGO_DOTS, WORDMARK } from "@/lib/logo";

export const alt = "Lattic. Real research, with a mentor.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture people see when a Lattic link is shared on WhatsApp, Instagram or LinkedIn. */
export default function Image() {
  const dots = LOGO_DOTS.map(([x, y, o]) => `<circle cx="${x}" cy="${y}" r="${DOT_R}" fill="#f4f1ec" fill-opacity="${o}"/>`).join("");
  const word = `<path d="${WORDMARK.flatMap((l) => l.paths).join("")}" fill="none" stroke="#f4f1ec" stroke-width="2.6"/>`;
  const logo = `<svg xmlns="http://www.w3.org/2000/svg" width="${FULL_BOX.w}" height="${FULL_BOX.h}" viewBox="${FULL_BOX.x} ${FULL_BOX.y} ${FULL_BOX.w} ${FULL_BOX.h}">${dots}${word}</svg>`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0c0d10", color: "#f4f1ec", padding: "70px 76px", position: "relative" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 610 }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 70, lineHeight: 1.06, letterSpacing: -2 }}>Real research, with a mentor.</div>
            <div style={{ display: "flex", marginTop: 28, fontSize: 32, lineHeight: 1.35, color: "#cfd0d4" }}>Your own question, real data and a Demo Day, in 8 weeks.</div>
          </div>
          <div style={{ display: "flex", marginTop: 44, fontSize: 28, color: "#ffb088" }}>Grades 9 to 12. First cohort free.</div>
        </div>
        {/* eslint-disable-next-line jsx-a11y/alt-text */}
        <img src={`data:image/svg+xml;base64,${Buffer.from(logo).toString("base64")}`} width={430} height={481} style={{ position: "absolute", left: 710, top: 74 }} />
      </div>
    ),
    size,
  );
}
