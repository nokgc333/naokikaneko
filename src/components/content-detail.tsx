import type { ReactNode } from "react";
import Image from "next/image";
import type { ContentEntry } from "@/lib/content/schema";
import ArticleBody from "./article-body";

const EYECATCH_WIDTH = 864;

type ContentDetailProps = {
  entry: ContentEntry;
  afterMeta?: ReactNode;
};

export default function ContentDetail({ entry, afterMeta }: ContentDetailProps) {
  return (
    <main className="mx-auto w-full max-w-5xl py-6 lg:px-20 lg:py-9">
      <h1 className="text-2xl font-bold">{entry.title}</h1>
      <hr className="my-6 border-border" />
      <div
        className="relative mx-auto mt-4 w-full overflow-hidden"
        style={{ maxWidth: `${EYECATCH_WIDTH}px`, aspectRatio: `${EYECATCH_WIDTH} / 414` }}
      >
        <Image
          src={entry.thumbnail ?? "/images/placeholder.svg"}
          alt={entry.title}
          fill
          sizes={`${EYECATCH_WIDTH}px`}
          loading="eager"
          fetchPriority="high"
          className="object-cover"
        />
      </div>
      <div className="mt-6 flex flex-wrap gap-2 text-sm text-muted-foreground">
        {entry.tags.map((tag) => (
          <span key={tag}>#{tag}</span>
        ))}
        <div className="ml-auto hidden flex-wrap gap-2 sm:flex">
          <span>
            追加日: <time>{entry.date}</time>
          </span>
          <span>
            更新日: <time>{entry.updatedDate}</time>
          </span>
        </div>
      </div>
      {afterMeta}
      <ArticleBody source={entry.body} className="w-full max-w-none" />
    </main>
  );
}
