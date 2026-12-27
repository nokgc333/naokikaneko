import type { Collection } from "@/lib/content";
import type { ContentEntry } from "@/lib/content/schema";
import { SITE_URL } from "./site";

export type JsonLdData = Record<string, unknown>;

const AUTHOR = { "@type": "Person", name: "Naoki Kaneko", url: SITE_URL };

export function buildWebSiteJsonLd(): JsonLdData {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "naokikaneko.com",
    url: SITE_URL,
    inLanguage: "ja",
    author: AUTHOR,
  };
}

export function buildPersonJsonLd(): JsonLdData {
  return {
    "@context": "https://schema.org",
    ...AUTHOR,
    sameAs: ["https://github.com/nokgc333"],
  };
}

function describeEntry(collection: Collection, entry: ContentEntry) {
  const url = `${SITE_URL}/${collection}/${encodeURIComponent(entry.slug)}`;

  return {
    description: entry.description,
    dateModified: entry.updatedDate,
    url,
    image: `${url}/opengraph-image`,
    inLanguage: "ja",
    author: AUTHOR,
    ...(entry.tags.length > 0 ? { keywords: entry.tags.join(", ") } : {}),
  };
}

export function buildBlogPostingJsonLd(entry: ContentEntry): JsonLdData {
  const common = describeEntry("blog", entry);

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: entry.title,
    datePublished: entry.date,
    mainEntityOfPage: common.url,
    ...common,
  };
}

export function buildCreativeWorkJsonLd(entry: ContentEntry): JsonLdData {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: entry.title,
    dateCreated: entry.date,
    ...describeEntry("work", entry),
    ...(entry.url ? { sameAs: entry.url } : {}),
  };
}

// The result goes into a script element, so text such as "</script>" must not end it early.
export function serializeJsonLd(data: JsonLdData): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
