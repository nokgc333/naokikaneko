import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { ContentEntry } from "@/lib/content/schema";
import WorkCard, { WORK_CARD_IMAGE_SIZES } from "./work-card";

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

describe("WorkCard", () => {
  it("links the title, image and tags to the work", () => {
    render(<WorkCard entry={entry} href="/work/sample" />);

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/work/sample");
    expect(link).toContainElement(screen.getByRole("heading", { level: 2, name: "Sample" }));
    expect(link).toHaveTextContent("#Next.js#TypeScript");
    expect(screen.getByRole("img", { name: "Sample" }).getAttribute("src")).toContain("sample.png");
  });

  it("shows a placeholder for a work without an image", () => {
    render(<WorkCard entry={{ ...entry, thumbnail: undefined }} href="/work/sample" />);

    expect(screen.getByRole("img").getAttribute("src")).toContain("placeholder.svg");
  });

  it("loads the image early only when asked", () => {
    const { rerender } = render(<WorkCard entry={entry} href="/work/sample" />);
    expect(screen.getByRole("img")).toHaveAttribute("loading", "lazy");
    expect(screen.getByRole("img")).not.toHaveAttribute("fetchpriority");

    rerender(<WorkCard entry={entry} href="/work/sample" priority />);
    expect(screen.getByRole("img")).toHaveAttribute("loading", "eager");
    expect(screen.getByRole("img")).toHaveAttribute("fetchpriority", "high");
  });

  it("tells the browser the shown width, so that it does not fetch a larger image", () => {
    render(<WorkCard entry={entry} href="/work/sample" />);

    expect(screen.getByRole("img")).toHaveAttribute("sizes", WORK_CARD_IMAGE_SIZES);
  });
});
