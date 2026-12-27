import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ContentDetail from "@/components/content-detail";
import JsonLd from "@/components/json-ld";
import RelatedPosts from "@/components/related-posts";
import TableOfContents from "@/components/table-of-contents";
import { getEntries, getEntry } from "@/lib/content";
import { extractHeadings } from "@/lib/content/toc";
import { buildEntryMetadata } from "@/lib/seo/metadata";
import { buildBlogPostingJsonLd } from "@/lib/seo/structured-data";

const RELATED_POST_COUNT = 5;

export function generateStaticParams() {
  return getEntries("blog").map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  return buildEntryMetadata("blog", (await params).slug);
}

export default async function ArticlePage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const entry = getEntry("blog", slug);

  if (!entry) {
    notFound();
  }

  const relatedPosts = getEntries("blog")
    .filter((post) => post.slug !== slug)
    .slice(0, RELATED_POST_COUNT);

  return (
    <>
      <JsonLd data={buildBlogPostingJsonLd(entry)} />
      <ContentDetail
        entry={entry}
        variant="article"
        sidebar={
          <>
            <RelatedPosts posts={relatedPosts} />
            <TableOfContents headings={extractHeadings(entry.body)} />
          </>
        }
      />
    </>
  );
}
