import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import type { ContentEntry } from "@/lib/content/schema";
import CategoryFilter from "./category-filter";

const make = (slug: string, category: ContentEntry["category"]): ContentEntry => ({
  title: slug,
  slug,
  date: "2025-01-01",
  updatedDate: "2025-01-01",
  tags: [],
  category,
  description: slug,
  body: "",
});

const entries = [
  make("tool-1", "Tool"),
  make("hda-1", "HDA"),
  make("tool-2", "Tool"),
  make("tool-3", "Tool"),
];

const workList = { entries, hrefPrefix: "/work", cardType: "work", gridClassName: "" } as const;

const hrefs = () => screen.queryAllByRole("link").map((link) => link.getAttribute("href"));

describe("CategoryFilter", () => {
  it("shows every entry unless a filter is given", () => {
    render(<CategoryFilter {...workList} />);

    expect(screen.getByRole("button", { name: "All", pressed: true })).toBeInTheDocument();
    expect(hrefs()).toEqual(["/work/tool-1", "/work/hda-1", "/work/tool-2", "/work/tool-3"]);
  });

  it("starts with the given filter and follows the chosen one", async () => {
    render(<CategoryFilter {...workList} defaultFilter="Tool" />);
    expect(hrefs()).toEqual(["/work/tool-1", "/work/tool-2", "/work/tool-3"]);

    await userEvent.click(screen.getByRole("button", { name: "HDA" }));
    expect(hrefs()).toEqual(["/work/hda-1"]);

    await userEvent.click(screen.getByRole("button", { name: "HP" }));
    expect(hrefs()).toEqual([]);
  });

  it("loads only the first two images early, because the others are below the fold", () => {
    render(<CategoryFilter {...workList} />);

    expect(screen.getAllByRole("img").map((image) => image.getAttribute("loading"))).toEqual([
      "eager",
      "eager",
      "lazy",
      "lazy",
    ]);
  });

  it("shows articles with a title and dates, and works without them", () => {
    const { rerender } = render(
      <CategoryFilter {...workList} hrefPrefix="/blog" cardType="blog" title="Blog" />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Blog" })).toBeInTheDocument();
    expect(screen.getAllByText("2025-01-01")).toHaveLength(entries.length);
    expect(hrefs()).toEqual(["/blog/tool-1", "/blog/hda-1", "/blog/tool-2", "/blog/tool-3"]);

    rerender(<CategoryFilter {...workList} />);
    expect(screen.queryByRole("heading", { level: 1 })).not.toBeInTheDocument();
    expect(screen.queryByText("2025-01-01")).not.toBeInTheDocument();
  });

  it("keeps the chosen order and category when the articles change to a list and back", async () => {
    render(<CategoryFilter {...workList} hrefPrefix="/blog" cardType="blog" />);
    const press = (name: string) => userEvent.click(screen.getByRole("button", { name }));

    await press("新しい順");
    expect(hrefs()).toEqual(["/blog/tool-3", "/blog/tool-2", "/blog/hda-1", "/blog/tool-1"]);
    expect(screen.queryAllByRole("paragraph")).toHaveLength(0);

    await press("リスト表示");
    await press("Tool");
    expect(hrefs()).toEqual(["/blog/tool-3", "/blog/tool-2", "/blog/tool-1"]);
    expect(screen.getAllByRole("paragraph")).toHaveLength(3);

    await press("グリッド表示");
    await press("古い順");
    expect(hrefs()).toEqual(["/blog/tool-1", "/blog/tool-2", "/blog/tool-3"]);
    expect(screen.queryAllByRole("paragraph")).toHaveLength(0);
  });

  it("offers no list or order for works", () => {
    render(<CategoryFilter {...workList} />);

    expect(screen.queryByRole("button", { name: "リスト表示" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "新しい順" })).not.toBeInTheDocument();
  });
});
