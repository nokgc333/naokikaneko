import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import Home from "./page";

it("shows the heading of the home page", () => {
  render(<Home />);

  expect(screen.getByRole("heading", { level: 1, name: "Work" })).toBeInTheDocument();
});
