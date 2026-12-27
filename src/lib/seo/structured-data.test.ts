import { describe, expect, it } from "vitest";
import type { ContentEntry } from "@/lib/content/schema";
import {
  buildBlogPostingJsonLd,
  buildCreativeWorkJsonLd,
  buildPersonJsonLd,
  buildWebSiteJsonLd,
  serializeJsonLd,
} from "./structured-data";

const entry: ContentEntry = {
  title: "Sample",
  slug: "sample",
  date: "2025-06-01",
  updatedDate: "2025-07-02",
  tags: ["Next.js", "TypeScript"],
  category: "Tool",
  description: "Description",
  url: "https://example.com/sample",
  body: "",
};

const context = { "@context": "https://schema.org" };
const author = { "@type": "Person", name: "Naoki Kaneko", url: "https://naokikaneko.com" };

const common = {
  ...context,
  description: "Description",
  dateModified: "2025-07-02",
  inLanguage: "ja",
  author,
  keywords: "Next.js, TypeScript",
};

describe("site-wide structured data", () => {
  it("describes the site and its author", () => {
    expect(buildWebSiteJsonLd()).toEqual({
      ...context,
      "@type": "WebSite",
      name: "naokikaneko.com",
      url: "https://naokikaneko.com",
      inLanguage: "ja",
      author,
    });
    expect(buildPersonJsonLd()).toEqual({
      ...context,
      ...author,
      sameAs: ["https://github.com/nokgc333"],
    });
  });
});

describe("structured data of an entry", () => {
  it("describes an article with full addresses and both dates", () => {
    expect(buildBlogPostingJsonLd(entry)).toEqual({
      ...common,
      "@type": "BlogPosting",
      headline: "Sample",
      datePublished: "2025-06-01",
      url: "https://naokikaneko.com/blog/sample",
      mainEntityOfPage: "https://naokikaneko.com/blog/sample",
      image: "https://naokikaneko.com/blog/sample/opengraph-image",
    });
  });

  it("describes a work and the page it is about", () => {
    expect(buildCreativeWorkJsonLd(entry)).toEqual({
      ...common,
      "@type": "CreativeWork",
      name: "Sample",
      dateCreated: "2025-06-01",
      url: "https://naokikaneko.com/work/sample",
      image: "https://naokikaneko.com/work/sample/opengraph-image",
      sameAs: "https://example.com/sample",
    });
  });

  it("leaves out what an entry does not have", () => {
    const plain = { ...entry, tags: [], url: undefined };

    expect(buildBlogPostingJsonLd(plain)).not.toHaveProperty("keywords");
    expect(buildCreativeWorkJsonLd(plain)).not.toHaveProperty("keywords");
    expect(buildCreativeWorkJsonLd(plain)).not.toHaveProperty("sameAs");
  });
});

describe("serializeJsonLd", () => {
  it("escapes every character that could end the script or the line, and keeps the value", () => {
    const name = "</script><b>x</b> & \u2028 \u2029";
    const text = serializeJsonLd({ name });

    expect(text).not.toMatch(/[<>&\u2028\u2029]/);
    expect(JSON.parse(text)).toEqual({ name });
  });
});
