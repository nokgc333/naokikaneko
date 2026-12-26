import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import RootLayout, { viewport } from "./layout";

const fontOptions = vi.hoisted(() => new Map<string, Record<string, unknown>>());

vi.mock("next/font/google", () => {
  const font = (name: string) => (options: Record<string, unknown>) => {
    fontOptions.set(name, options);
    return { variable: `--font-${name}` };
  };
  return { Roboto: font("roboto"), Noto_Sans_JP: font("noto"), Geist_Mono: font("mono") };
});

function renderLayout() {
  return renderToStaticMarkup(
    <RootLayout params={Promise.resolve({})}>
      <p>page body</p>
    </RootLayout>,
  );
}

describe("RootLayout", () => {
  it("marks the document as Japanese and renders the page", () => {
    const html = renderLayout();

    expect(html).toContain('<html lang="ja"');
    expect(html).toContain("<p>page body</p>");
  });

  it("makes every font available to the style sheet", () => {
    const html = renderLayout();

    expect(html).toContain("--font-roboto --font-noto --font-mono");
  });

  it("uses a theme color that matches the background", () => {
    expect(viewport.themeColor).toBe("#ffffff");
  });
});

describe("RootLayout fonts", () => {
  it("never swaps the Japanese web font in after the first paint, to avoid layout shift", () => {
    expect(fontOptions.get("noto")?.display).toBe("optional");
  });

  it("does not preload the fonts that are not needed for the first paint", () => {
    expect(fontOptions.get("noto")?.preload).toBe(false);
    expect(fontOptions.get("mono")?.preload).toBe(false);
  });
});
