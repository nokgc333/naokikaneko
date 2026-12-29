import { render, screen, waitFor } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import ContactWidget from "./contact-widget";

describe("ContactWidget", () => {
  it("initially shows only the round open button and hides the form", () => {
    render(<ContactWidget />);

    expect(screen.getByRole("button", { name: "お問い合わせを開く" })).toBeInTheDocument();
    expect(screen.queryByLabelText("個人・法人名")).not.toBeInTheDocument();
  });

  it("shows the form when the open button is pressed and hides it again with the close button", async () => {
    const user = userEvent.setup();
    render(<ContactWidget />);

    await user.click(screen.getByRole("button", { name: "お問い合わせを開く" }));
    expect(await screen.findByLabelText("個人・法人名")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "閉じる" }));
    expect(screen.queryByLabelText("個人・法人名")).not.toBeInTheDocument();
  });

  it.each([
    ["pointed at", (user: UserEvent) => user.hover(screen.getByRole("button"))],
    ["focused", (user: UserEvent) => user.tab()],
  ])("loads the form as soon as the open button is %s, not before", async (_, reach) => {
    const load = vi.fn();
    vi.resetModules();
    vi.doMock("./contact-form", () => {
      load();
      return { default: () => null };
    });
    const { default: FreshWidget } = await import("./contact-widget");
    render(<FreshWidget />);
    expect(load).not.toHaveBeenCalled();

    await reach(userEvent.setup());

    await waitFor(() => expect(load).toHaveBeenCalledOnce());
    vi.doUnmock("./contact-form");
  });
});
