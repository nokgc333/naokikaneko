import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ENTRY_FILTERS } from "@/lib/content/entry-filter";
import CategoryTabs from "./category-tabs";

describe("CategoryTabs", () => {
  it("offers every filter in a labelled navigation", () => {
    render(<CategoryTabs activeFilter="All" onChange={() => {}} />);

    const buttons = within(screen.getByRole("navigation", { name: "カテゴリ" })).getAllByRole(
      "button",
    );

    expect(buttons.map((button) => button.textContent)).toEqual(ENTRY_FILTERS);
  });

  it("marks only the active filter as pressed", () => {
    render(<CategoryTabs activeFilter="HDA" onChange={() => {}} />);

    expect(screen.getAllByRole("button", { pressed: true })).toEqual([
      screen.getByRole("button", { name: "HDA" }),
    ]);
  });

  it("reports the chosen filter", async () => {
    const onChange = vi.fn();
    render(<CategoryTabs activeFilter="All" onChange={onChange} />);

    await userEvent.click(screen.getByRole("button", { name: "Tool" }));

    expect(onChange).toHaveBeenCalledExactlyOnceWith("Tool");
  });
});
