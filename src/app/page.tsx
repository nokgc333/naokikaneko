import CategoryFilter from "@/components/category-filter";
import { getEntries } from "@/lib/content";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-7xl py-6 lg:py-9">
      <h1 className="mb-6 text-3xl font-bold">Work</h1>
      <CategoryFilter entries={getEntries("work")} hrefPrefix="/work" defaultFilter="Tool" />
    </main>
  );
}
