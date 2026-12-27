import { beforeEach, describe, expect, it, vi } from "vitest";
import { getEntry } from "@/lib/content";
import type { ContentEntry } from "@/lib/content/schema";
import { buildEntryMetadata } from "./metadata";

vi.mock("@/lib/content");

const entry: ContentEntry = {
  title: "Sample",
  slug: "sample",
  date: "2025-06-01",
  updatedDate: "2025-06-02",
  tags: [],
  category: "Tool",
  description: "Description",
  thumbnail: "/images/uploads/sample.png",
  body: "",
};

beforeEach(() => {
  vi.mocked(getEntry).mockImplementation((collection, slug) =>
    collection === "blog" && slug === "sample" ? entry : undefined,
  );
});

describe("buildEntryMetadata", () => {
  it("describes the entry to search engines and to social networks", () => {
    const shared = { title: "Sample", description: "Description" };

    expect(buildEntryMetadata("blog", "sample")).toEqual({
      ...shared,
      alternates: { canonical: "/blog/sample" },
      openGraph: { ...shared, type: "article", url: "/blog/sample" },
      twitter: { ...shared, card: "summary_large_image" },
    });
  });

  it("says nothing about an unknown entry", () => {
    expect(buildEntryMetadata("work", "sample")).toEqual({});
  });
});
