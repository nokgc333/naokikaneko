import { describe, expect, it } from "vitest";
import { checkCollection } from "./check";
import type { Collection } from "./index";

const valid = {
  title: "Title",
  slug: "sample",
  date: "2026-01-01",
  updatedDate: "2026-01-02",
  tags: ["a"],
  category: "Tool",
  thumbnail: "/images/uploads/sample.png",
  url: "https://example.com",
  description: "Description",
};

const fileExists = (file: string) => file === "/images/uploads/sample.png";

function check(change: Record<string, unknown> = {}, collection: Collection = "work") {
  const entry = { file: "sample.mdx", data: { ...valid, ...change } };
  return checkCollection(collection, [entry], fileExists).map((issue) => issue.message);
}

describe("checkCollection", () => {
  it("accepts a valid article, with or without the optional values", () => {
    expect(check()).toEqual([]);
    expect(check({ thumbnail: undefined, url: undefined, tags: undefined })).toEqual([]);
  });

  it.each([
    ["an empty description", { description: "" }, "description: "],
    ["an unknown category", { category: "Misc" }, "category: "],
    ["a slug that differs from the file name", { slug: "other" }, "must match the file name"],
    ["a date in another format", { date: "2026/01/01" }, "date must be a real date"],
    ["a day that does not exist", { date: "2026-02-30" }, "date must be a real date"],
    ["a month that does not exist", { updatedDate: "2026-13-01" }, "updatedDate must be a real"],
    ["an update before the date", { updatedDate: "2025-12-31" }, "must not be earlier than date"],
    ["an image in another place", { thumbnail: "/x.png" }, "must be under /images/uploads/"],
    ["an image of another type", { thumbnail: "/images/uploads/a.bmp" }, "must be a png, jpg"],
    ["a missing image", { thumbnail: "/images/uploads/a.png" }, "does not exist"],
    ["a link that is not a web address", { url: "javascript:alert(1)" }, "url must start with"],
    ["an empty tag", { tags: ["ok", " "] }, "tags must not contain"],
    ["a tag with spaces around it", { tags: [" padded"] }, "tags must not contain"],
  ])("reports %s", (_, change, message) => {
    expect(check(change)).toEqual([expect.stringContaining(message)]);
  });

  it("reports a slug that does not work well in a URL", () => {
    const entry = { file: "Bad Slug.mdx", data: { ...valid, slug: "Bad Slug" } };

    expect(checkCollection("work", [entry], fileExists)).toEqual([
      { file: "Bad Slug.mdx", message: "slug must use lowercase letters, digits and hyphens" },
    ]);
  });

  it("requires a category for works only", () => {
    expect(check({ category: undefined })).toEqual(["category is required for Work entries"]);
    expect(check({ category: undefined }, "blog")).toEqual([]);
  });

  it("reports every missing value", () => {
    const issues = checkCollection("blog", [{ file: "empty.mdx", data: {} }], fileExists);

    for (const key of ["title", "slug", "date", "updatedDate", "description"]) {
      expect(issues.some((issue) => issue.message.startsWith(key))).toBe(true);
    }
  });

  it("reports a slug that is used twice and names both files", () => {
    const entries = ["sample.md", "sample.mdx"].map((file) => ({ file, data: valid }));

    expect(checkCollection("work", entries, fileExists)).toEqual([
      { file: "sample.mdx", message: 'duplicated slug "sample" (also used by sample.md)' },
    ]);
  });
});
