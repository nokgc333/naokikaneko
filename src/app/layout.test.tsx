import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import RootLayout, { metadata, viewport } from "./layout";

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

vi.mock("@/components/site-header", () => ({ default: () => <header>header</header> }));
vi.mock("@/components/site-footer", () => ({ default: () => <footer>footer</footer> }));
vi.mock("@/components/contact-widget", () => ({ default: () => <aside>widget</aside> }));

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

  it("adds the site name to the title of every page", () => {
    expect(metadata.title).toEqual({
      default: "naokikaneko.com",
      template: "%s | naokikaneko.com",
    });
  });

  it("resolves addresses against the public site", () => {
    expect(String(metadata.metadataBase)).toBe("https://naokikaneko.com/");
  });

  it("uses a theme color that matches the background", () => {
    expect(viewport.themeColor).toBe("#ffffff");
  });
});

describe("RootLayout landmarks", () => {
  it("places the header, the page, the footer and the contact panel in order", () => {
    const html = renderLayout();

    const order = ["header", "page body", "footer", "widget"].map((text) => html.indexOf(text));
    expect(order.every((index) => index >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it("describes the site and its author on every page", () => {
    const types = [
      ...renderLayout().matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g),
    ];

    expect(types.map(([, json]) => JSON.parse(json)["@type"])).toEqual(["WebSite", "Person"]);
  });

  it("puts a skip link to the main content before everything else", () => {
    const html = renderLayout();

    expect(html.indexOf('href="#main-content"')).toBeGreaterThan(-1);
    expect(html.indexOf('href="#main-content"')).toBeLessThan(html.indexOf("header"));
  });

  it("makes the content wrapper a focus target for the skip link", () => {
    expect(renderLayout()).toMatch(/<div id="main-content" tabindex="-1"/);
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
