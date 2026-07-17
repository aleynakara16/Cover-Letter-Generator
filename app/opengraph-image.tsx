import { ImageResponse } from "next/og";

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
          justifyContent: "center",
          padding: 96,
          background: "#0A0A0A",
          backgroundImage:
            "radial-gradient(circle at 78% 30%, rgba(37,99,235,0.35), transparent 55%)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            marginBottom: 48,
          }}
        >
          <div
            style={{
              display: "flex",
              width: 40,
              height: 40,
              background: "linear-gradient(135deg, #2563EB 0%, #60A5FA 100%)",
              borderRadius: 10,
            }}
          />
          <div style={{ display: "flex", fontSize: 34, color: "#FAFAFA", fontWeight: 700 }}>
            easyCover
          </div>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 68,
            lineHeight: 1.1,
            fontWeight: 700,
            color: "#FAFAFA",
            maxWidth: 950,
          }}
        >
          Land your next job faster with AI.
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 28,
            fontSize: 30,
            color: "#A1A1AA",
            maxWidth: 820,
          }}
        >
          Tailored cover letters, ATS scoring, resume optimization &amp; interview prep.
        </div>
      </div>
    ),
    { ...size }
  );
}
