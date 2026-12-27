import type { ReactNode } from "react";
import Image from "next/image";
import type { ContentEntry } from "@/lib/content/schema";
import ArticleBody from "./article-body";

const WORK_IMAGE_WIDTH = 864;

type ContentDetailProps = {
  entry: ContentEntry;
  variant: "work" | "article";
  sidebar?: ReactNode;
  afterMeta?: ReactNode;
};

export default function ContentDetail({ entry, variant, sidebar, afterMeta }: ContentDetailProps) {
  const isArticle = variant === "article";
  const imageSrc = entry.thumbnail ?? "/images/placeholder.svg";

  return (
    <main
      className={`mx-auto w-full ${isArticle ? "max-w-4xl" : "max-w-5xl"} py-6 lg:px-20 lg:py-9`}
    >
      {sidebar}
      <h1 className="text-2xl font-bold">{entry.title}</h1>
      <hr className="my-6 border-border" />
      {isArticle ? (
        <Image
          src={imageSrc}
          alt={entry.title}
          width={800}
          height={450}
          sizes="(min-width: 1024px) 736px, 100vw"
          loading="eager"
          fetchPriority="high"
          className="mx-auto mt-4 h-auto w-full object-contain"
        />
      ) : (
        <div
          className="relative mx-auto mt-4 w-full overflow-hidden"
          style={{ maxWidth: `${WORK_IMAGE_WIDTH}px`, aspectRatio: `${WORK_IMAGE_WIDTH} / 414` }}
        >
          <Image
            src={imageSrc}
            alt={entry.title}
            fill
            sizes={`${WORK_IMAGE_WIDTH}px`}
            loading="eager"
            fetchPriority="high"
            className="object-cover"
          />
        </div>
      )}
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
      <ArticleBody
        source={entry.body}
        className={isArticle ? "max-w-4xl" : "w-full max-w-none"}
        headingIds={isArticle}
      />
    </main>
  );
}
