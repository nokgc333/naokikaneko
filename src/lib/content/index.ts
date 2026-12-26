import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { contentFrontmatterSchema, type ContentEntry } from "./schema";

export type Collection = "work" | "blog";

// Entries of the same day are ordered by slug, so that the list never depends on the file system.
function newestFirst(a: ContentEntry, b: ContentEntry): number {
  return `${a.date} ${a.slug}` < `${b.date} ${b.slug}` ? 1 : -1;
}

export function getEntries(collection: Collection): ContentEntry[] {
  const dir = path.join(process.cwd(), "content", collection);

  if (!fs.existsSync(dir)) {
    return [];
  }

  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".md") || file.endsWith(".mdx"))
    .map((file) => {
      const { data, content } = matter(fs.readFileSync(path.join(dir, file), "utf-8"));
      return { ...contentFrontmatterSchema.parse(data), body: content.trim() };
    })
    .sort(newestFirst);
}

export function getEntry(collection: Collection, slug: string): ContentEntry | undefined {
  return getEntries(collection).find((entry) => entry.slug === slug);
}
