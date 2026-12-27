import { describe, expect, it } from "vitest";
import { ENTRY_FILTERS, filterAndSortEntries, toggleSortOrder } from "./entry-filter";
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

describe("filterAndSortEntries", () => {
  it("keeps every entry for All", () => {
    expect(filterAndSortEntries(entries, "All", "desc")).toEqual(entries);
  });

  it("keeps the entries of one category in their order", () => {
    expect(filterAndSortEntries(entries, "Tool", "desc").map((entry) => entry.slug)).toEqual(["a", "c"]);
  });

  it("returns nothing for a category without entries", () => {
    expect(filterAndSortEntries(entries, "HP", "desc")).toEqual([]);
  });

  it("reverses the order without changing the given entries", () => {
    const slugs = (list: ContentEntry[]) => list.map((entry) => entry.slug);

    expect(slugs(filterAndSortEntries(entries, "All", "asc"))).toEqual(["c", "b", "a"]);
    expect(slugs(filterAndSortEntries(entries, "Tool", "asc"))).toEqual(["c", "a"]);
    expect(slugs(entries)).toEqual(["a", "b", "c"]);
  });
});

describe("toggleSortOrder", () => {
  it("switches between newest first and oldest first", () => {
    expect(toggleSortOrder("desc")).toBe("asc");
    expect(toggleSortOrder("asc")).toBe("desc");
  });
});

describe("ENTRY_FILTERS", () => {
  it("offers All before the categories", () => {
    expect(ENTRY_FILTERS).toEqual(["All", "Tool", "HDA", "HP", "Others"]);
  });
});
