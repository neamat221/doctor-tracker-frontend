import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/seo";

export const runtime = "edge";
export const alt = `${siteConfig.name} — ${siteConfig.shortDescription}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const shell = {
  width: "100%",
  height: "100%",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  background: "linear-gradient(135deg, #17231f 0%, #21322c 52%, #101a17 100%)",
  color: "#ffffff",
  fontFamily: "sans-serif",
  padding: 72,
};

const brandRow = {
  display: "flex",
  alignItems: "center",
  gap: 18,
};

const mark = {
  width: 62,
  height: 62,
  borderRadius: 20,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "#c6a66b",
  color: "#17231f",
  fontSize: 36,
  fontWeight: 700,
};

const eyebrow = {
  display: "flex",
  alignItems: "center",
  fontSize: 20,
  letterSpacing: 3,
  color: "#b8ccc1",
  textTransform: "uppercase",
  fontWeight: 600,
};

const title = {
  display: "flex",
  fontSize: 78,
  lineHeight: 1.04,
  letterSpacing: -2,
  fontWeight: 800,
  maxWidth: 940,
  marginTop: 22,
  marginBottom: 24,
};

const description = {
  display: "flex",
  fontSize: 28,
  lineHeight: 1.45,
  color: "#d7e2dc",
  maxWidth: 900,
};

const footer = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  borderTop: "1px solid rgba(255,255,255,0.14)",
  paddingTop: 26,
  color: "#b8ccc1",
  fontSize: 20,
};

const pill = {
  display: "flex",
  alignItems: "center",
  borderRadius: 999,
  border: "1px solid rgba(198,166,107,0.28)",
  background: "rgba(198,166,107,0.1)",
  color: "#d4bc8b",
  padding: "10px 20px",
  fontSize: 18,
  fontWeight: 600,
};

export default function Image() {
  return new ImageResponse(
    (
      <div style={shell}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={brandRow}>
            <div style={mark}>+</div>
            <div style={{ display: "flex", fontSize: 34, fontWeight: 700, letterSpacing: -1 }}>
              med<span style={{ color: "#c6a66b" }}>track</span>
            </div>
          </div>

          <div style={{ marginTop: 72, display: "flex" }}>
            <div style={eyebrow}>MODERN HEALTHCARE OPERATIONS</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={title}>Care, beautifully organized.</div>
            <div style={description}>
              One secure workspace to manage doctors, patients, appointments,
              and the details that matter.
            </div>
          </div>
        </div>

        <div style={footer}>
          <div style={pill}>Doctor Tracker · {siteConfig.name}</div>
          <div style={{ display: "flex" }}>medtrack.health</div>
        </div>
      </div>
    ),
    size,
  );
}
