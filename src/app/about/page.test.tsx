import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import About, { metadata } from "./page";

describe("About", () => {
  it("introduces the author under one main heading", () => {
    render(<About />);

    expect(
      screen.getAllByRole("heading").map(({ tagName, textContent }) => [tagName, textContent]),
    ).toEqual([
      ["H1", "Naoki Kaneko / Engineer"],
      ["H2", "Skill, Tools"],
      ["H2", "Certifications"],
      ["H2", "SNS"],
      ["H2", "Contact"],
    ]);
  });

  it("opens the profile in a new tab without giving it access to this page", () => {
    render(<About />);

    const link = screen.getByRole("link", { name: "GitHub" });
    expect(link).toHaveAttribute("href", "https://github.com/nokgc333");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("starts a mail to the shown address", () => {
    render(<About />);

    const link = screen.getByRole("link", { name: /@/ });
    expect(link.getAttribute("href")).toBe(`mailto:${link.textContent?.replace(/^\S+ /, "")}`);
  });

  it("names its own address, so that search engines keep one copy", () => {
    expect(metadata).toMatchObject({ title: "About", alternates: { canonical: "/about" } });
  });

  it("marks no Japanese text as English", () => {
    const { container } = render(<About />);

    for (const element of container.querySelectorAll('[lang="en"]'))
      expect(element.textContent).not.toMatch(/[\u3040-\u30ff\u4e00-\u9fff]/);
  });
});
