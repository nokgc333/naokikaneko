"use client";

import { useState } from "react";
import CategoryTabs from "@/components/category-tabs";
import WorkCard from "@/components/work-card";
import { filterEntries, type FilterValue } from "@/lib/content/entry-filter";
import type { ContentEntry } from "@/lib/content/schema";

const PRIORITY_IMAGE_COUNT = 2;

type CategoryFilterProps = {
  entries: ContentEntry[];
  hrefPrefix: string;
  defaultFilter?: FilterValue;
};

export default function CategoryFilter({
  entries,
  hrefPrefix,
  defaultFilter = "All",
}: CategoryFilterProps) {
  const [activeFilter, setActiveFilter] = useState<FilterValue>(defaultFilter);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-4 border-b border-border pb-4">
        <CategoryTabs activeFilter={activeFilter} onChange={setActiveFilter} />
      </div>
      <div className="mt-4 grid grid-cols-1 gap-1 md:grid-cols-2">
        {filterEntries(entries, activeFilter).map((entry, index) => (
          <WorkCard
            key={entry.slug}
            entry={entry}
            href={`${hrefPrefix}/${entry.slug}`}
            priority={index < PRIORITY_IMAGE_COUNT}
          />
        ))}
      </div>
    </div>
  );
}
