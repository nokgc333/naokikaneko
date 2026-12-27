import { getEntries, getEntry } from "@/lib/content";
import { OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE, renderEntryOgImage } from "@/lib/seo/og-image";

export const alt = "Work";
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export function generateStaticParams() {
  return getEntries("work").map((entry) => ({ slug: entry.slug }));
}

export default async function Image({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  return renderEntryOgImage(getEntry("work", slug)?.title ?? "", "Work");
}
