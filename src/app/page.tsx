import type { Metadata } from "next";
import CategoryFilter from "@/components/category-filter";
import { getEntries } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-7xl py-6 lg:py-9">
      <h1 className="mb-6 text-3xl font-bold">Work</h1>
      <CategoryFilter
        entries={getEntries("work")}
        hrefPrefix="/work"
        cardType="work"
        gridClassName="grid-cols-1 gap-1 md:grid-cols-2"
        defaultFilter="Tool"
      />
    </main>
  );
}
