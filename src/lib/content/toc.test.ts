import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ArticleBody from "@/components/article-body";
import { extractHeadings } from "./toc";

describe("extractHeadings", () => {
  it("returns the text, depth and id of every heading in order", () => {
    expect(extractHeadings("## First\n\nText.\n\n### `second` one\n")).toEqual([
      { id: "user-content-first", text: "First", depth: 2 },
      { id: "user-content-second-one", text: "second one", depth: 3 },
    ]);
  });

  it("ignores lines that only look like headings", () => {
    expect(extractHeadings("Text.\n\n```sh\n# a comment\n```\n")).toEqual([]);
  });

  it("uses the same ids as the rendered article, whatever the headings contain", async () => {
    const source = [
      "## 見出し",
      "### 見出し",
      "## Hello, **World**!",
      "## Logo ![the logo](/logo.png)",
      "## Press <kbd>K</kbd>",
      "## [Link](https://example.com)",
    ].join("\n\n");
    const html = renderToStaticMarkup(
      await ArticleBody({ source, className: "", headingIds: true }),
    );

    const rendered = [...html.matchAll(/<h\d id="([^"]+)"/g)].map((match) => match[1]);

    expect(rendered).toHaveLength(6);
    expect(extractHeadings(source).map((heading) => heading.id)).toEqual(rendered);
  });
});
