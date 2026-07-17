import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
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
          background: "#000000",
          borderRadius: 7,
        }}
      >
        <div
          style={{
            display: "flex",
            width: 14,
            height: 14,
            background:
              "linear-gradient(135deg, #2563EB 0%, #60A5FA 100%)",
            borderRadius: 4,
          }}
        />
      </div>
    ),
    { ...size }
  );
}
