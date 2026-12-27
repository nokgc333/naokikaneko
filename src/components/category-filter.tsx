"use client";

import { useState } from "react";
import CategoryTabs from "@/components/category-tabs";
import ContentCard from "@/components/content-card";
import WorkCard from "@/components/work-card";
import { filterEntries, type FilterValue } from "@/lib/content/entry-filter";
import type { ContentEntry } from "@/lib/content/schema";

const PRIORITY_IMAGE_COUNT = 2;

const cardComponents = {
  work: WorkCard,
  blog: ContentCard,
};

type CategoryFilterProps = {
  entries: ContentEntry[];
  hrefPrefix: string;
  cardType: keyof typeof cardComponents;
  gridClassName: string;
  defaultFilter?: FilterValue;
  title?: string;
};

export default function CategoryFilter({
  entries,
  hrefPrefix,
  cardType,
  gridClassName,
  defaultFilter = "All",
  title,
}: CategoryFilterProps) {
  const [activeFilter, setActiveFilter] = useState<FilterValue>(defaultFilter);
  const CardComponent = cardComponents[cardType];

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-4 border-b border-border pb-4">
        {title ? <h1 className="text-3xl font-bold">{title}</h1> : null}
        <CategoryTabs activeFilter={activeFilter} onChange={setActiveFilter} />
      </div>
      <div className={`mt-4 grid ${gridClassName}`}>
        {filterEntries(entries, activeFilter).map((entry, index) => (
          <CardComponent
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
