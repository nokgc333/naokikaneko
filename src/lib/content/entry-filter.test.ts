import { describe, expect, it } from "vitest";
import { ENTRY_FILTERS, filterEntries } from "./entry-filter";
import type { ContentEntry } from "./schema";

const make = (slug: string, category: ContentEntry["category"]): ContentEntry => ({
  title: slug,
  slug,
  date: "2025-01-01",
  updatedDate: "2025-01-01",
  tags: [],
  category,
  description: slug,
  body: "",
});

const entries = [make("a", "Tool"), make("b", "HDA"), make("c", "Tool")];

describe("filterEntries", () => {
  it("keeps every entry for All", () => {
    expect(filterEntries(entries, "All")).toEqual(entries);
  });

  it("keeps the entries of one category in their order", () => {
    expect(filterEntries(entries, "Tool").map((entry) => entry.slug)).toEqual(["a", "c"]);
  });

  it("returns nothing for a category without entries", () => {
    expect(filterEntries(entries, "HP")).toEqual([]);
  });
});

describe("ENTRY_FILTERS", () => {
  it("offers All before the categories", () => {
    expect(ENTRY_FILTERS).toEqual(["All", "Tool", "HDA", "HP", "Others"]);
  });
});
