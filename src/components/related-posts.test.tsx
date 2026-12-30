import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { ContentEntry } from "@/lib/content/schema";
import RelatedPosts from "./related-posts";

const make = (slug: string, thumbnail?: string): ContentEntry => ({
  title: `Title ${slug}`,
  slug,
  date: "2025-06-01",
  updatedDate: "2025-06-02",
  tags: [],
  category: "Others",
  thumbnail,
  description: "Description",
  body: "",
});

describe("RelatedPosts", () => {
  it("links the title, date and image of each article", () => {
    render(<RelatedPosts posts={[make("a", "/images/uploads/a.png"), make("b")]} />);

    const [first, second] = screen.getAllByRole("link");
    expect(first).toHaveAttribute("href", "/blog/a");
    expect(first).toHaveTextContent("2025-06-01Title a");
    const image = screen.getByRole("img", { name: "Title a" });
    expect(image.getAttribute("src")).toContain("a.png");
    expect(image).toHaveAttribute("sizes", "143px");
    expect(second).toHaveAttribute("href", "/blog/b");
    expect(screen.getByRole("img", { name: "Title b" }).getAttribute("src")).toContain(
      "placeholder.svg",
    );
  });

  it("shows nothing without other articles", () => {
    const { container } = render(<RelatedPosts posts={[]} />);

    expect(container).toBeEmptyDOMElement();
  });
});
