import { beforeEach, describe, expect, it, vi } from "vitest";
import { getEntries } from "@/lib/content";
import { renderEntryOgImage } from "@/lib/seo/og-image";
import Image, { alt, contentType, generateStaticParams, size } from "./opengraph-image";
import * as twitter from "./twitter-image";

vi.mock("@/lib/seo/og-image", async (load) => ({
  ...(await load<typeof import("@/lib/seo/og-image")>()),
  renderEntryOgImage: vi.fn(),
}));

const draw = (slug: string) =>
  Image({ params: Promise.resolve({ slug }), searchParams: Promise.resolve({}) });

beforeEach(() => vi.mocked(renderEntryOgImage).mockClear());

describe("sharing image of /blog/[slug]", () => {
  it("draws the title of every entry", async () => {
    const entries = getEntries("blog");

    expect(entries.length).toBeGreaterThan(0);
    expect(generateStaticParams()).toEqual(entries.map(({ slug }) => ({ slug })));
    for (const { slug, title } of entries) {
      await draw(slug);
      expect(renderEntryOgImage).toHaveBeenLastCalledWith(title, "Blog");
    }
  });

  it("draws only the section for an unknown entry", async () => {
    await draw("missing");

    expect(renderEntryOgImage).toHaveBeenCalledWith("", "Blog");
  });

  it("gives both networks the same image and description", () => {
    const image = { alt, size, contentType, default: Image, generateStaticParams };

    expect(image).toMatchObject({ alt: "Blog", contentType: "image/png" });
    expect(twitter).toMatchObject(image);
  });
});
