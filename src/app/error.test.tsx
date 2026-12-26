import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ErrorPage from "./error";

describe("ErrorPage", () => {
  afterEach(() => vi.restoreAllMocks());

  it("tells the visitor what to do and logs the error", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const error = new Error("boom");

    render(<ErrorPage error={error} />);

    expect(screen.getByRole("heading", { name: "エラーが発生しました" })).toBeInTheDocument();
    expect(screen.queryByText("boom")).not.toBeInTheDocument();
    expect(log).toHaveBeenCalledWith(error);
  });
});
