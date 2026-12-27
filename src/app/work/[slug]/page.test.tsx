import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getEntries, getEntry } from "@/lib/content";
import type { ContentEntry } from "@/lib/content/schema";
import WorkDetailPage, { generateMetadata, generateStaticParams } from "./page";

vi.mock("@/lib/content");
vi.mock("@/components/article-body", () => ({ default: () => null }));

const entry: ContentEntry = {
  title: "Sample",
  slug: "sample",
  date: "2025-06-01",
  updatedDate: "2025-06-02",
  tags: [],
  category: "Tool",
  description: "Description",
  url: "https://example.com/sample",
  body: "",
};

const props = (slug: string) => ({
  params: Promise.resolve({ slug }),
  searchParams: Promise.resolve({}),
});
const page = (slug: string) => WorkDetailPage(props(slug));

beforeEach(() => {
  vi.mocked(getEntries).mockReturnValue([entry, { ...entry, slug: "other" }]);
  vi.mocked(getEntry).mockImplementation((collection, slug) =>
    collection === "work" && slug === entry.slug ? entry : undefined,
  );
});

describe("WorkDetailPage", () => {
  it("builds one page for every work", () => {
    expect(generateStaticParams()).toEqual([{ slug: "sample" }, { slug: "other" }]);
    expect(getEntries).toHaveBeenCalledWith("work");
  });

  it("shows the work and links to its address", async () => {
    render(await page("sample"));

    expect(screen.getByRole("heading", { level: 1, name: "Sample" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "https://example.com/sample" })).toHaveAttribute(
      "href",
      "https://example.com/sample",
    );
  });

  it("shows no link for a work without an address", async () => {
    vi.mocked(getEntry).mockReturnValue({ ...entry, url: undefined });

    render(await page("sample"));

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("answers with the 404 page for an unknown work", async () => {
    await expect(page("missing")).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
  });

  it("describes itself to search engines", async () => {
    expect(await generateMetadata(props("sample"))).toMatchObject({
      title: "Sample",
      alternates: { canonical: "/work/sample" },
    });
  });

  it("carries its structured data", async () => {
    const { container } = render(await page("sample"));

    const script = container.querySelector('script[type="application/ld+json"]');
    expect(JSON.parse(script?.textContent ?? "")).toMatchObject({
      "@type": "CreativeWork",
      name: "Sample",
    });
  });
});
