import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ContentDetail from "@/components/content-detail";
import JsonLd from "@/components/json-ld";
import { getEntries, getEntry } from "@/lib/content";
import { buildEntryMetadata } from "@/lib/seo/metadata";
import { buildCreativeWorkJsonLd } from "@/lib/seo/structured-data";

export function generateStaticParams() {
  return getEntries("work").map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  return buildEntryMetadata("work", (await params).slug);
}

export default async function WorkDetailPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const entry = getEntry("work", slug);

  if (!entry) {
    notFound();
  }

  return (
    <>
      <JsonLd data={buildCreativeWorkJsonLd(entry)} />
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
    </>
  );
}
