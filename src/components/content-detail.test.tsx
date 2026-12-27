import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ContentEntry } from "@/lib/content/schema";
import ContentDetail from "./content-detail";

// React renders async components only on the server.
vi.mock("./article-body", () => ({
  default: ({ source }: { source: string }) => <div data-testid="body">{source}</div>,
}));

const entry: ContentEntry = {
  title: "Sample",
  slug: "sample",
  date: "2025-01-01",
  updatedDate: "2025-02-02",
  tags: ["alpha", "beta"],
  category: "Tool",
  description: "Description",
  thumbnail: "/images/uploads/sample.png",
  body: "Hello **body**",
};

describe("ContentDetail", () => {
  it("shows the title, tags, dates and text of the entry", () => {
    render(<ContentDetail entry={entry} />);

    const main = screen.getByRole("main");
    expect(main).toContainElement(screen.getByRole("heading", { level: 1, name: "Sample" }));
    expect(main).toHaveTextContent("#alpha#beta");
    expect(main).toHaveTextContent("追加日: 2025-01-01更新日: 2025-02-02");
    expect(screen.getByTestId("body")).toHaveTextContent("Hello **body**");
  });

  it("loads the image early, because it is the largest element at the top", () => {
    render(<ContentDetail entry={entry} />);

    const image = screen.getByRole("img", { name: "Sample" });
    expect(image.getAttribute("src")).toContain("sample.png");
    expect(image).toHaveAttribute("loading", "eager");
    expect(image).toHaveAttribute("fetchpriority", "high");
    expect(image).toHaveAttribute("sizes", "864px");
  });

  it("shows a placeholder for an entry without an image", () => {
    render(<ContentDetail entry={{ ...entry, thumbnail: undefined }} />);

    expect(screen.getByRole("img").getAttribute("src")).toContain("placeholder.svg");
  });

  it("puts extra content between the tags and the text", () => {
    render(<ContentDetail entry={entry} afterMeta={<p>extra</p>} />);

    const extra = screen.getByText("extra");
    expect(extra.previousElementSibling).toHaveTextContent("#alpha");
    expect(extra.nextElementSibling).toBe(screen.getByTestId("body"));
  });
});
