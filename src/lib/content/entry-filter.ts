import type { ContentEntry } from "./schema";
import { workCategories } from "./work-categories";

export type FilterValue = "All" | (typeof workCategories)[number];
export type ViewMode = "grid" | "list";
export type SortOrder = "desc" | "asc";

export const ENTRY_FILTERS: FilterValue[] = ["All", ...workCategories];

// The entries come newest first, so the ascending order is the reverse.
export function filterAndSortEntries(
  entries: ContentEntry[],
  filter: FilterValue,
  sortOrder: SortOrder,
): ContentEntry[] {
  const filtered =
    filter === "All" ? entries : entries.filter((entry) => entry.category === filter);
  return sortOrder === "asc" ? [...filtered].reverse() : filtered;
}

export function toggleSortOrder(order: SortOrder): SortOrder {
  return order === "desc" ? "asc" : "desc";
}
