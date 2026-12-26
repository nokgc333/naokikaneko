import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ArticleBody from "./article-body";

async function render(source: string, props: { headingIds?: boolean } = {}) {
  return renderToStaticMarkup(await ArticleBody({ source, className: "max-w-4xl", ...props }));
}

describe("ArticleBody", () => {
  it("renders Markdown inside the prose wrapper", async () => {
    const html = await render("Hello **world**");

    expect(html).toMatch(/^<div class="prose [^"]*max-w-4xl">/);
    expect(html).toContain("<strong>world</strong>");
  });

  it("supports tables and strikethrough", async () => {
    const html = await render("| a | b |\n|---|---|\n| 1 | ~~2~~ |");

    expect(html).toContain("<table>");
    expect(html).toContain("<del>2</del>");
  });

  it("gives the boxes of a task list an accessible name", async () => {
    const html = await render("- [x] first\n- [ ] second");

    expect(html).toContain('aria-label="完了"');
    expect(html).toContain('aria-label="未完了"');
  });

  it("gives headings an id only when asked, with a prefix that cannot clash with the page", async () => {
    expect(await render("## My heading")).toContain("<h2>My heading</h2>");
    expect(await render("## My heading", { headingIds: true })).toContain(
      '<h2 id="user-content-my-heading">',
    );
  });
});

describe("ArticleBody sanitizing", () => {
  it.each([
    ["a script", "before\n\n<script>alert(1)</script>\n\nafter", "script"],
    ["an event handler", 'before\n\n<img src="x" onError="alert(1)" />\n\nafter', "alert"],
    ["a frame", 'before\n\n<iframe src="https://example.com" />\n\nafter', "iframe"],
    ["a script link", "before\n\n[link](javascript:alert(1))\n\nafter", "javascript:"],
  ])("drops %s and keeps the text around it", async (_, source, forbidden) => {
    const html = await render(source);

    expect(html).not.toContain(forbidden);
    expect(html).toContain("before");
    expect(html).toContain("after");
  });
});
