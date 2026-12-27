import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import { visit } from "unist-util-visit";
import { toString } from "mdast-util-to-string";
import GithubSlugger from "github-slugger";
import type { Heading } from "mdast";

export type TocHeading = {
  id: string;
  text: string;
  depth: number;
};

export function extractHeadings(markdown: string): TocHeading[] {
  const tree = unified().use(remarkParse).use(remarkGfm).parse(markdown);
  const slugger = new GithubSlugger();
  const headings: TocHeading[] = [];

  visit(tree, "heading", (node: Heading) => {
    // Image descriptions and tags are left out, because the ids on the page do not contain them.
    const text = toString(node, { includeImageAlt: false, includeHtml: false });
    headings.push({
      id: `user-content-${slugger.slug(text)}`,
      text: text.trim(),
      depth: node.depth,
    });
  });

  return headings;
}
