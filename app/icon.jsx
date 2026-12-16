import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 16,
          background: "#17231f",
          color: "#c6a66b",
          fontSize: 44,
          fontWeight: 700,
        }}
      >
        +
      </div>
    ),
    size,
  );
}
