import { describe, it, expect, vi, beforeEach } from "vitest";
import { Resend } from "resend";
import { resetRateLimit } from "@/lib/security/rate-limit";
import { POST } from "./route";

const sendMock = vi.fn();

vi.mock("resend", () => ({
  Resend: vi.fn(function () {
    return { emails: { send: sendMock } };
  }),
}));

function makeRequest() {
  return new Request("http://localhost:3000/api/contact", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: " Taro ", email: "taro@example.com", message: "Hello\n" }),
  });
}

describe("POST /api/contact", () => {
  beforeEach(() => {
    sendMock.mockReset().mockResolvedValue({ data: { id: "test-id" }, error: null });
    resetRateLimit();
    vi.stubEnv("RESEND_API_KEY", "test-key");
    vi.stubEnv("ADMIN_EMAIL", "admin@example.com");
    vi.stubEnv("CONTACT_MAIL_FROM", "お問い合わせ <contact@example.com>");
  });

  it("sends the trimmed message through the mail provider with the configured key", async () => {
    const response = await POST(makeRequest());

    expect(response.status).toBe(200);
    expect(Resend).toHaveBeenCalledWith("test-key");
    expect(sendMock).toHaveBeenCalledExactlyOnceWith({
      from: "お問い合わせ <contact@example.com>",
      to: "admin@example.com",
      replyTo: "taro@example.com",
      subject: "【お問い合わせ】Taro様より",
      text: "お名前: Taro\nメールアドレス: taro@example.com\n\nHello",
    });
  });

  it("answers 500 when the mail provider refuses the message", async () => {
    sendMock.mockResolvedValue({ data: null, error: { message: "provider down" } });
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await POST(makeRequest());

    expect(response.status).toBe(500);
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});
