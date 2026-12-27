import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getEntries } from "@/lib/content";
import Home, { metadata } from "./page";

describe("Home", () => {
  it("shows the tools first, newest first", () => {
    render(<Home />);

    const tools = getEntries("work").filter((entry) => entry.category === "Tool");

    expect(tools.length).toBeGreaterThan(0);
    expect(screen.getByRole("heading", { level: 1, name: "Work" })).toBeInTheDocument();
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(
      tools.map((entry) => `/work/${entry.slug}`),
    );
  });

  it("names its own address, so that search engines keep one copy", () => {
    expect(metadata).toMatchObject({ alternates: { canonical: "/" } });
  });
});
