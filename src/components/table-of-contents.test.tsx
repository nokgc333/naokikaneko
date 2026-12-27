import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { TocHeading } from "@/lib/content/toc";
import TableOfContents from "./table-of-contents";

const headings: TocHeading[] = [
  { id: "first", text: "First", depth: 2 },
  { id: "second", text: "Second", depth: 3 },
];

let report: (entries: { isIntersecting: boolean; target: Element }[]) => void;
const observe = vi.fn();
const disconnect = vi.fn();

class FakeIntersectionObserver {
  observe = observe;
  disconnect = disconnect;
  constructor(callback: typeof report) {
    report = callback;
  }
}

function renderWithArticle() {
  return render(
    <>
      <h2 id="first">First</h2>
      <h3 id="second">Second</h3>
      <TableOfContents headings={headings} />
    </>,
  );
}

function scrollTo(id: string, isIntersecting = true) {
  act(() => report([{ isIntersecting, target: document.getElementById(id)! }]));
}

const link = (name: string) => screen.getByRole("link", { name });

beforeEach(() => vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("TableOfContents", () => {
  it("renders nothing for an article without headings", () => {
    const { container } = render(<TableOfContents headings={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("links to every heading and indents the deeper ones", () => {
    renderWithArticle();

    expect(link("First")).toHaveAttribute("href", "#first");
    expect(parseFloat(link("First").parentElement!.style.paddingLeft)).toBe(0);
    expect(link("Second")).toHaveAttribute("href", "#second");
    expect(link("Second").parentElement!.style.paddingLeft).toBe("0.75rem");
  });

  it("highlights the heading on screen, and keeps it until the next one appears", () => {
    renderWithArticle();
    expect(link("Second")).not.toHaveClass("underline");

    scrollTo("second");
    expect(link("Second")).toHaveClass("underline");

    scrollTo("second", false);
    expect(link("Second")).toHaveClass("underline");

    scrollTo("first");
    expect(link("First")).toHaveClass("underline");
    expect(link("Second")).not.toHaveClass("underline");
  });

  it("skips headings that are missing from the page and stops watching when it goes away", () => {
    const { unmount } = render(<TableOfContents headings={headings} />);
    expect(observe).not.toHaveBeenCalled();

    unmount();
    expect(disconnect).toHaveBeenCalledOnce();
  });
});
