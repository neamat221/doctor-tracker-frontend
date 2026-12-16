import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/seo";

export const runtime = "edge";
export const alt = `${siteConfig.name} — ${siteConfig.shortDescription}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          background: "#17231f",
          color: "#ffffff",
          fontFamily: "sans-serif",
          padding: 80,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 18,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#c6a66b",
              color: "#17231f",
              fontSize: 34,
              fontWeight: 700,
            }}
          >
            +
          </div>
          <div style={{ display: "flex", fontSize: 30, fontWeight: 700 }}>
            med<span style={{ color: "#c6a66b" }}>track</span>
          </div>
        </div>
        <div
          style={{
            marginTop: 48,
            display: "flex",
            fontSize: 72,
            lineHeight: 1.1,
            letterSpacing: -2,
            fontWeight: 800,
            maxWidth: 900,
          }}
        >
          {siteConfig.title}
        </div>
        <div
          style={{
            marginTop: 24,
            display: "flex",
            fontSize: 28,
            lineHeight: 1.45,
            color: "#d7e2dc",
            maxWidth: 880,
          }}
        >
          {siteConfig.description}
        </div>
      </div>
    ),
    size,
  );
}
