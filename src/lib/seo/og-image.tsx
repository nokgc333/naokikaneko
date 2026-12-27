import { ImageResponse } from "next/og";

export const OG_IMAGE_SIZE = { width: 1200, height: 630 };
export const OG_IMAGE_CONTENT_TYPE = "image/png";

const OWNER = "NAOKI KANEKO";
const PRINTABLE_ASCII = /^[\x20-\x7e]+$/;

// Only text from this repository is drawn, so the renderer never reads an untrusted image.
const options = { ...OG_IMAGE_SIZE, renderer: "sharp" } as const;

const canvas = {
  width: "100%",
  height: "100%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "#ffffff",
  color: "#000000",
};

export function renderSiteOgImage(): ImageResponse {
  return new ImageResponse(
    <div style={{ ...canvas, fontSize: 72, fontWeight: 700, letterSpacing: "-0.02em" }}>
      {OWNER}
    </div>,
    options,
  );
}

export function renderEntryOgImage(title: string, label: string): ImageResponse {
  // The built-in font has no Japanese letters, so a Japanese title gives way to the label.
  const headline = PRINTABLE_ASCII.test(title) ? title : label;

  return new ImageResponse(
    <div style={{ ...canvas, flexDirection: "column", gap: 24, padding: 80 }}>
      <div style={{ fontSize: 28, letterSpacing: "0.1em", color: "#555555" }}>
        {label.toUpperCase()}
      </div>
      <div style={{ fontSize: 84, fontWeight: 700, textAlign: "center", letterSpacing: "-0.02em" }}>
        {headline}
      </div>
      <div style={{ fontSize: 32, color: "#555555" }}>{OWNER}</div>
    </div>,
    options,
  );
}
