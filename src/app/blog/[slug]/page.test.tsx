import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getEntries, getEntry } from "@/lib/content";
import type { ContentEntry } from "@/lib/content/schema";
import ArticlePage, { generateMetadata, generateStaticParams } from "./page";

vi.mock("@/lib/content");
vi.mock("@/components/article-body", () => ({ default: () => null }));

const make = (slug: string): ContentEntry => ({
  title: `Title ${slug}`,
  slug,
  date: "2025-06-01",
  updatedDate: "2025-06-02",
  tags: [],
  category: "Others",
  description: "Description",
  body: "## First heading",
});

const articles = ["a", "b", "c", "d", "e", "f", "g"].map(make);

const props = (slug: string) => ({
  params: Promise.resolve({ slug }),
  searchParams: Promise.resolve({}),
});
const page = (slug: string) => ArticlePage(props(slug));

beforeEach(() => {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.mocked(getEntries).mockImplementation((collection) => (collection === "blog" ? articles : []));
  vi.mocked(getEntry).mockImplementation((collection, slug) =>
    collection === "blog" ? articles.find((entry) => entry.slug === slug) : undefined,
  );
});

describe("ArticlePage", () => {
  it("builds one page for every article", () => {
    expect(generateStaticParams()).toEqual(articles.map(({ slug }) => ({ slug })));
  });

  it("shows the article with its table of contents", async () => {
    render(await page("b"));

    expect(screen.getByRole("heading", { level: 1, name: "Title b" })).toBeInTheDocument();
    const contents = within(screen.getByRole("navigation", { name: "目次" }));
    expect(contents.getByRole("link", { name: "First heading" })).toHaveAttribute(
      "href",
      "#user-content-first-heading",
    );
  });

  it("offers the five newest other articles", async () => {
    render(await page("b"));

    const related = within(screen.getByRole("navigation", { name: "関連記事" }));
    expect(related.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "/blog/a",
      "/blog/c",
      "/blog/d",
      "/blog/e",
      "/blog/f",
    ]);
  });

  it("answers with the 404 page for an unknown article", async () => {
    await expect(page("missing")).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
  });

  it("describes itself to search engines", async () => {
    expect(await generateMetadata(props("b"))).toMatchObject({
      title: "Title b",
      alternates: { canonical: "/blog/b" },
    });
  });

  it("carries its structured data", async () => {
    const { container } = render(await page("b"));

    const script = container.querySelector('script[type="application/ld+json"]');
    expect(JSON.parse(script?.textContent ?? "")).toMatchObject({
      "@type": "BlogPosting",
      headline: "Title b",
    });
  });
});
