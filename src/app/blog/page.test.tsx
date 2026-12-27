import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getEntries } from "@/lib/content";
import BlogPage, { metadata } from "./page";

describe("BlogPage", () => {
  it("shows every article, newest first", () => {
    render(<BlogPage />);

    const articles = getEntries("blog");

    expect(articles.length).toBeGreaterThan(0);
    expect(screen.getByRole("heading", { level: 1, name: "Blog" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "All", pressed: true })).toBeInTheDocument();
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(
      articles.map((entry) => `/blog/${entry.slug}`),
    );
  });

  it("names its own address, so that search engines keep one copy", () => {
    expect(metadata).toMatchObject({ title: "Blog", alternates: { canonical: "/blog" } });
  });
});
