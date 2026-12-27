import { notFound } from "next/navigation";
import ContentDetail from "@/components/content-detail";
import RelatedPosts from "@/components/related-posts";
import TableOfContents from "@/components/table-of-contents";
import { getEntries, getEntry } from "@/lib/content";
import { extractHeadings } from "@/lib/content/toc";

const RELATED_POST_COUNT = 5;

export function generateStaticParams() {
  return getEntries("blog").map((entry) => ({ slug: entry.slug }));
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = getEntry("blog", slug);

  if (!entry) {
    notFound();
  }

  const relatedPosts = getEntries("blog")
    .filter((post) => post.slug !== slug)
    .slice(0, RELATED_POST_COUNT);

  return (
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
  );
}
