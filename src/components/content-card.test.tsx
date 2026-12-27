import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { ContentEntry } from "@/lib/content/schema";
import ContentCard, { CONTENT_CARD_IMAGE_SIZES } from "./content-card";

const entry: ContentEntry = {
  title: "Sample",
  slug: "sample",
  date: "2025-06-01",
  updatedDate: "2025-06-01",
  tags: ["Next.js", "TypeScript"],
  category: "Tool",
  thumbnail: "/images/uploads/sample.png",
  description: "Description",
  body: "",
};

describe("ContentCard", () => {
  it("links the title, image, tags and date to the article", () => {
    render(<ContentCard entry={entry} href="/blog/sample" />);

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/blog/sample");
    expect(link).toContainElement(screen.getByRole("heading", { level: 2, name: "Sample" }));
    expect(link).toHaveTextContent("#Next.js#TypeScript2025-06-01");
    expect(screen.getByRole("img", { name: "Sample" }).getAttribute("src")).toContain("sample.png");
  });

  it("shows a placeholder for an article without an image", () => {
    render(<ContentCard entry={{ ...entry, thumbnail: undefined }} href="/blog/sample" />);

    expect(screen.getByRole("img").getAttribute("src")).toContain("placeholder.svg");
  });

  it("loads the image early only when asked", () => {
    const { rerender } = render(<ContentCard entry={entry} href="/blog/sample" />);
    expect(screen.getByRole("img")).toHaveAttribute("loading", "lazy");
    expect(screen.getByRole("img")).not.toHaveAttribute("fetchpriority");

    rerender(<ContentCard entry={entry} href="/blog/sample" priority />);
    expect(screen.getByRole("img")).toHaveAttribute("loading", "eager");
    expect(screen.getByRole("img")).toHaveAttribute("fetchpriority", "high");
  });

  it("tells the browser the shown width, so that it does not fetch a larger image", () => {
    render(<ContentCard entry={entry} href="/blog/sample" />);

    expect(screen.getByRole("img")).toHaveAttribute("sizes", CONTENT_CARD_IMAGE_SIZES);
  });
});
