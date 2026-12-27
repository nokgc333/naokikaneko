import { notFound } from "next/navigation";
import ContentDetail from "@/components/content-detail";
import { getEntries, getEntry } from "@/lib/content";

export function generateStaticParams() {
  return getEntries("work").map((entry) => ({ slug: entry.slug }));
}

export default async function WorkDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = getEntry("work", slug);

  if (!entry) {
    notFound();
  }

  return (
    <ContentDetail
      entry={entry}
      variant="work"
      afterMeta={
        entry.url ? (
          <a href={entry.url} className="mt-4 inline-block text-primary underline">
            {entry.url}
          </a>
        ) : null
      }
    />
  );
}
