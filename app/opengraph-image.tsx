import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Match 'n Move - compare free moving quotes across New Zealand";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const [hero, mark, extraBold, medium] = await Promise.all([
    readFile(join(process.cwd(), "public/og/og-hero.jpg")),
    readFile(join(process.cwd(), "public/logo-mark.png")),
    readFile(join(process.cwd(), "public/og/Figtree-ExtraBold.woff")),
    readFile(join(process.cwd(), "public/og/Figtree-Medium.woff")),
  ]);
  const heroSrc = `data:image/jpeg;base64,${hero.toString("base64")}`;
  const markSrc = `data:image/png;base64,${mark.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          background: "linear-gradient(150deg, #fff8ec 0%, #ffffff 50%, #eaf3fb 100%)",
          color: "#0b2556",
          display: "flex",
          fontFamily: "Figtree",
          height: "100%",
          width: "100%",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "60px 56px", width: 640 }}>
          <div style={{ alignItems: "center", display: "flex", gap: 16 }}>
            <img src={markSrc} width={64} height={64} alt="" />
            <div style={{ display: "flex", fontSize: 34, fontWeight: 800, letterSpacing: "-0.02em" }}>
              Match <span style={{ color: "#f39a12", margin: "0 8px" }}>&apos;n</span> Move
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 60, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.05 }}>
              Compare NZ moving quotes.
            </div>
            <div style={{ color: "#1656a6", display: "flex", fontSize: 60, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.05 }}>
              Less moving stress.
            </div>
            <div style={{ color: "#475569", display: "flex", fontSize: 28, fontWeight: 500, lineHeight: 1.4, marginTop: 22 }}>
              One free request. Quotes from movers on your route.
            </div>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            {["Free", "No obligation", "NZ-wide"].map((label) => (
              <div
                key={label}
                style={{
                  alignItems: "center",
                  background: "#ffffff",
                  border: "2px solid #dbe3ee",
                  borderRadius: 999,
                  display: "flex",
                  fontSize: 22,
                  whiteSpace: "nowrap",
                  fontWeight: 800,
                  padding: "10px 22px",
                }}
              >
                {label}
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", padding: "0", width: 560 }}>
          <img src={heroSrc} width={560} height={630} alt="" style={{ objectFit: "cover" }} />
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Figtree", data: extraBold, weight: 800, style: "normal" },
        { name: "Figtree", data: medium, weight: 500, style: "normal" },
      ],
    },
  );
}
