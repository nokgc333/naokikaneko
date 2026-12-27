import type { Metadata } from "next";
import CategoryFilter from "@/components/category-filter";
import { getEntries } from "@/lib/content";

export const metadata: Metadata = {
  title: "Blog",
  description: "Naoki Kaneko | Tech Blog",
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  return (
    <main className="mx-auto w-full max-w-7xl py-6 lg:py-9">
      <CategoryFilter
        entries={getEntries("blog")}
        hrefPrefix="/blog"
        cardType="blog"
        gridClassName="mx-auto w-fit max-w-7xl grid-cols-[minmax(0,424px)] gap-1 sm:grid-cols-[repeat(2,minmax(0,424px))] lg:grid-cols-[repeat(3,minmax(0,424px))]"
        title="Blog"
      />
    </main>
  );
}
