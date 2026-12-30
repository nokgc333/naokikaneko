import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { ContentEntry } from "@/lib/content/schema";
import ContentListItem from "./content-list-item";

const entry: ContentEntry = {
  title: "Sample",
  slug: "sample",
  date: "2025-06-01",
  updatedDate: "2025-06-01",
  tags: ["Next.js", "TypeScript"],
  category: "Others",
  thumbnail: "/images/uploads/sample.png",
  description: "Description",
  body: "",
};

describe("ContentListItem", () => {
  it("links the title, image, description, tags and date to the article", () => {
    render(<ContentListItem entry={entry} href="/blog/sample" />);

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/blog/sample");
    expect(link).toContainElement(screen.getByRole("heading", { level: 2, name: "Sample" }));
    expect(link).toHaveTextContent("Description#Next.js#TypeScript2025-06-01");
    const image = screen.getByRole("img", { name: "Sample" });
    expect(image.getAttribute("src")).toContain("sample.png");
    expect(image).toHaveAttribute("sizes", "(min-width: 640px) 267px, 120px");
  });

  it("shows a placeholder for an article without an image", () => {
    render(<ContentListItem entry={{ ...entry, thumbnail: undefined }} href="/blog/sample" />);

    expect(screen.getByRole("img").getAttribute("src")).toContain("placeholder.svg");
  });
});
