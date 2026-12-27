import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getEntries } from "@/lib/content";
import Home from "./page";

describe("Home", () => {
  it("links to every work, newest first", () => {
    render(<Home />);

    expect(screen.getByRole("heading", { level: 1, name: "Work" })).toBeInTheDocument();
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(
      getEntries("work").map((entry) => `/work/${entry.slug}`),
    );
  });

  it("loads only the first two images early, because the others are below the fold", () => {
    render(<Home />);

    const loading = screen.getAllByRole("img").map((image) => image.getAttribute("loading"));

    expect(loading.slice(0, 3)).toEqual(["eager", "eager", "lazy"]);
    expect(new Set(loading.slice(2))).toEqual(new Set(["lazy"]));
  });
});
