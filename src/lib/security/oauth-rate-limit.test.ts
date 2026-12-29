import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isOauthRateLimited, rateLimitedResponse } from "./oauth-rate-limit";
import { checkRateLimit, resetRateLimit } from "./rate-limit";

const from = (ip: string) =>
  new Request("http://localhost/x", { headers: { "x-forwarded-for": ip } });

describe("isOauthRateLimited", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetRateLimit();
  });
  afterEach(() => vi.useRealTimers());

  it("allows ten requests and blocks the eleventh from one client", () => {
    const results = Array.from({ length: 11 }, () => isOauthRateLimited(from("192.0.2.1")));

    expect(results).toEqual([...Array(10).fill(false), true]);
  });

  it("lets the client in again after ten minutes", () => {
    for (let i = 0; i < 11; i++) isOauthRateLimited(from("192.0.2.1"));

    vi.advanceTimersByTime(10 * 60 * 1000);
    expect(isOauthRateLimited(from("192.0.2.1"))).toBe(true);
    vi.advanceTimersByTime(1);
    expect(isOauthRateLimited(from("192.0.2.1"))).toBe(false);
  });

  it("counts each client separately", () => {
    for (let i = 0; i < 11; i++) isOauthRateLimited(from("192.0.2.1"));

    expect(isOauthRateLimited(from("192.0.2.2"))).toBe(false);
  });

  it("does not share its count with the contact form", () => {
    for (let i = 0; i < 6; i++) checkRateLimit("192.0.2.1");

    expect(isOauthRateLimited(from("192.0.2.1"))).toBe(false);
  });
});

describe("rateLimitedResponse", () => {
  it("answers 429 without revealing the limit", async () => {
    const response = rateLimitedResponse();

    expect(response.status).toBe(429);
    expect(await response.text()).toBe("Too many requests");
  });
});
