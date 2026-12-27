import type { ContentEntry } from "./schema";
import { workCategories } from "./work-categories";

export type FilterValue = "All" | (typeof workCategories)[number];

export const ENTRY_FILTERS: FilterValue[] = ["All", ...workCategories];

export function filterEntries(entries: ContentEntry[], filter: FilterValue): ContentEntry[] {
  return filter === "All" ? entries : entries.filter((entry) => entry.category === filter);
}
