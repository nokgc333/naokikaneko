import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimit } from "@/lib/security/rate-limit";
import { GET } from "./route";

const start = (origin = "https://example.com") =>
  GET(new Request(`${origin}/api/decap-oauth/auth`));

function readCookie(response: Response) {
  const [pair, ...attributes] = (response.headers.get("set-cookie") ?? "").split("; ");
  return { pair, attributes };
}

describe("GET /api/decap-oauth/auth", () => {
  beforeEach(() => {
    resetRateLimit();
    vi.stubEnv("GITHUB_OAUTH_CLIENT_ID", "test-client-id");
    vi.stubEnv("GITHUB_OAUTH_CLIENT_SECRET", "test-client-secret");
  });

  it("redirects to GitHub and asks only for write access to public repositories", async () => {
    const response = await start();

    expect(response.status).toBe(302);
    const location = new URL(response.headers.get("location") ?? "");
    expect(location.origin + location.pathname).toBe("https://github.com/login/oauth/authorize");
    expect(Object.fromEntries(location.searchParams)).toEqual({
      client_id: "test-client-id",
      redirect_uri: "https://example.com/api/decap-oauth/callback",
      scope: "public_repo",
      state: expect.stringMatching(/^[0-9a-f-]{36}$/),
    });
  });

  it("keeps the state it sent in a short-lived cookie that scripts cannot read", async () => {
    const response = await start();

    const state = new URL(response.headers.get("location") ?? "").searchParams.get("state");
    const { pair, attributes } = readCookie(response);
    expect(pair).toBe(`decap_oauth_state=${state}`);
    expect(attributes).toEqual([
      "HttpOnly",
      "SameSite=Lax",
      "Path=/api/decap-oauth",
      "Max-Age=600",
      "Secure",
    ]);
  });

  it("uses a new state for every login", async () => {
    const [first, second] = [await start(), await start()];

    expect(readCookie(first).pair).not.toBe(readCookie(second).pair);
  });

  it("omits Secure over plain http so that local development works", async () => {
    expect(readCookie(await start("http://localhost:3000")).attributes).not.toContain("Secure");
  });

  it.each(["GITHUB_OAUTH_CLIENT_ID", "GITHUB_OAUTH_CLIENT_SECRET"])(
    "answers 500 and logs only the name when %s is missing",
    async (name) => {
      vi.stubEnv(name, "");
      const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      const response = await start();

      expect(response.status).toBe(500);
      expect(await response.text()).toBe("OAuth is not configured");
      expect(response.headers.get("location")).toBeNull();
      const logged = errorSpy.mock.calls.flat().join(" ");
      expect(logged).toContain(name);
      expect(logged).not.toMatch(/test-client-(id|secret)/);
      errorSpy.mockRestore();
    },
  );

  it("answers 429 from the eleventh request of one client", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 11; i++) statuses.push((await start()).status);

    expect(statuses).toEqual([...Array(10).fill(302), 429]);
  });
});
