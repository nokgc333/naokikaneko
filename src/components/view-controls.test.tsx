import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ViewControls from "./view-controls";

const props = { onViewChange: () => {}, onSortToggle: () => {} };

describe("ViewControls", () => {
  it("names the sort button after the current order", () => {
    const { rerender } = render(<ViewControls {...props} view="grid" sortOrder="desc" />);
    expect(screen.getByRole("button", { name: "新しい順" })).toBeInTheDocument();

    rerender(<ViewControls {...props} view="grid" sortOrder="asc" />);
    expect(screen.getByRole("button", { name: "古い順" })).toBeInTheDocument();
  });

  it("marks only the current view as pressed", () => {
    const { rerender } = render(<ViewControls {...props} view="grid" sortOrder="desc" />);
    expect(screen.getAllByRole("button", { pressed: true })).toEqual([
      screen.getByRole("button", { name: "グリッド表示" }),
    ]);

    rerender(<ViewControls {...props} view="list" sortOrder="desc" />);
    expect(screen.getAllByRole("button", { pressed: true })).toEqual([
      screen.getByRole("button", { name: "リスト表示" }),
    ]);
  });

  it("reports the chosen view and the change of order", async () => {
    const onViewChange = vi.fn();
    const onSortToggle = vi.fn();
    render(
      <ViewControls
        view="grid"
        sortOrder="desc"
        onViewChange={onViewChange}
        onSortToggle={onSortToggle}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "リスト表示" }));
    await userEvent.click(screen.getByRole("button", { name: "グリッド表示" }));
    expect(onViewChange.mock.calls).toEqual([["list"], ["grid"]]);
    expect(onSortToggle).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("button", { name: "新しい順" }));
    expect(onSortToggle).toHaveBeenCalledOnce();
  });
});
