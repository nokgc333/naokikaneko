import type { MetadataRoute } from "next";
import { getEntries } from "@/lib/content";
import { SITE_URL } from "@/lib/seo/site";

function entryRoutes(collection: "work" | "blog"): MetadataRoute.Sitemap {
  return getEntries(collection).map((entry) => ({
    url: `${SITE_URL}/${collection}/${entry.slug}`,
    lastModified: entry.updatedDate,
    changeFrequency: "monthly",
    priority: 0.6,
  }));
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/blog`, changeFrequency: "weekly", priority: 0.7 },
    ...entryRoutes("work"),
    ...entryRoutes("blog"),
  ];
}
