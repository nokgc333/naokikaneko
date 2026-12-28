import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ContactForm from "./contact-form";

async function fillAndSend() {
  const user = userEvent.setup();
  render(<ContactForm />);
  await user.type(screen.getByLabelText("個人・法人名"), "Taro");
  await user.type(screen.getByLabelText("メールアドレス"), "taro@example.com");
  await user.type(screen.getByLabelText("本文"), "Hello");
  await user.click(screen.getByRole("button", { name: "送信" }));
}

describe("ContactForm", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("ties each error to its field and sends nothing when the fields are empty", async () => {
    const user = userEvent.setup();
    render(<ContactForm />);
    const name = screen.getByLabelText("個人・法人名");
    expect(name).not.toHaveAttribute("aria-invalid");

    await user.click(screen.getByRole("button", { name: "送信" }));

    expect(await screen.findByText("個人・法人名を入力してください")).toBeInTheDocument();
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(name).toHaveAccessibleDescription("個人・法人名を入力してください");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("sends the input and announces the success in place of the form", async () => {
    await fillAndSend();

    expect(await screen.findByRole("status")).toHaveTextContent("送信しました");
    expect(screen.queryByRole("button", { name: "送信" })).not.toBeInTheDocument();
    const [path, options] = vi.mocked(fetch).mock.calls[0];
    expect(path).toBe("/api/contact");
    expect(JSON.parse(String(options?.body))).toEqual({
      name: "Taro",
      email: "taro@example.com",
      message: "Hello",
      honeypot: "",
    });
  });

  it("cannot be sent twice while the first message is on its way", async () => {
    vi.stubGlobal("fetch", vi.fn().mockReturnValue(new Promise(() => {})));

    await fillAndSend();

    expect(screen.getByRole("button", { name: "送信" })).toBeDisabled();
  });

  it("announces a failure and keeps the input, so that the visitor can try again", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, json: async () => ({}) }));
    vi.spyOn(console, "error").mockImplementation(() => {});

    await fillAndSend();

    const failure = await screen.findByText("送信に失敗しました。時間をおいて再度お試しください。");
    expect(failure).toHaveAttribute("role", "alert");
    expect(screen.getByLabelText("本文")).toHaveValue("Hello");
    expect(screen.getByRole("button", { name: "送信" })).toBeEnabled();
  });

  it("hides the trap field from people and assistive technology", () => {
    const { container } = render(<ContactForm />);

    const trap = container.querySelector('input[name="honeypot"]');
    expect(trap).toHaveAttribute("aria-hidden", "true");
    expect(trap).toHaveAttribute("tabindex", "-1");
  });
});
