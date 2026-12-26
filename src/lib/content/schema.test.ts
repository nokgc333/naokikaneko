import { describe, expect, it } from "vitest";
import { z } from "zod";
import { contentFrontmatterSchema } from "./schema";
import { workCategories } from "./work-categories";

const valid = {
  title: "Title",
  slug: "slug",
  date: "2025-01-01",
  updatedDate: "2025-01-02",
  description: "Description",
};

describe("contentFrontmatterSchema", () => {
  it("fills in the optional values", () => {
    expect(contentFrontmatterSchema.parse(valid)).toEqual({
      ...valid,
      tags: [],
      category: "Others",
    });
  });

  it.each(workCategories)("accepts the category %s", (category) => {
    expect(contentFrontmatterSchema.parse({ ...valid, category }).category).toBe(category);
  });

  it("rejects an unknown category", () => {
    expect(contentFrontmatterSchema.safeParse({ ...valid, category: "Game" }).success).toBe(false);
  });

  it.each(Object.keys(valid))("requires %s", (key) => {
    const missing = contentFrontmatterSchema.safeParse({ ...valid, [key]: undefined });
    const empty = contentFrontmatterSchema.safeParse({ ...valid, [key]: "" });

    expect([missing.success, empty.success]).toEqual([false, false]);
  });

  it("never compiles code at runtime, because the CSP forbids eval", () => {
    expect(z.config().jitless).toBe(true);
  });
});
