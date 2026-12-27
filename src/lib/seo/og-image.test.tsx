import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderEntryOgImage, renderSiteOgImage } from "./og-image";

const imageResponse = vi.hoisted(() => vi.fn());

vi.mock("next/og", () => ({
  ImageResponse: class {
    constructor(...args: unknown[]) {
      imageResponse(...args);
    }
  },
}));

function drawn() {
  const [element, options] = imageResponse.mock.calls[0];
  const texts = [...renderToStaticMarkup(element).matchAll(/>([^<]+)</g)].map(([, text]) => text);
  return { texts, options };
}

beforeEach(() => imageResponse.mockClear());

describe("renderSiteOgImage", () => {
  it("draws the owner in the size that social networks expect", () => {
    renderSiteOgImage();

    expect(drawn()).toEqual({
      texts: ["NAOKI KANEKO"],
      options: { width: 1200, height: 630, renderer: "sharp" },
    });
  });
});

describe("renderEntryOgImage", () => {
  it("draws the section, the title and the owner", () => {
    renderEntryOgImage("pipeboard", "Work");

    expect(drawn()).toEqual({
      texts: ["WORK", "pipeboard", "NAOKI KANEKO"],
      options: { width: 1200, height: 630, renderer: "sharp" },
    });
  });

  it.each(["MDXでできること", ""])("draws the section instead of the title %j", (title) => {
    renderEntryOgImage(title, "Blog");

    expect(drawn().texts).toEqual(["BLOG", "Blog", "NAOKI KANEKO"]);
  });
});
