import WorkCard from "@/components/work-card";
import { getEntries } from "@/lib/content";

const PRIORITY_IMAGE_COUNT = 2;

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-7xl py-6 lg:py-9">
      <h1 className="mb-6 text-3xl font-bold">Work</h1>
      <div className="grid grid-cols-1 gap-1 md:grid-cols-2">
        {getEntries("work").map((entry, index) => (
          <WorkCard
            key={entry.slug}
            entry={entry}
            href={`/work/${entry.slug}`}
            priority={index < PRIORITY_IMAGE_COUNT}
          />
        ))}
      </div>
    </main>
  );
}
