import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimit } from "@/lib/security/rate-limit";
import { GET } from "./route";

const ORIGIN = "https://example.com";
const fetchMock = vi.fn();

function callback(query = "code=test-code&state=abc", cookie = "decap_oauth_state=abc") {
  return GET(new Request(`${ORIGIN}/api/decap-oauth/callback?${query}`, { headers: { cookie } }));
}

const githubAnswers = (body: unknown) => fetchMock.mockResolvedValue({ json: async () => body });

/** Runs the popup page's script with a stand-in window and reports what it does. */
function runPopup(html: string) {
  const { scripts } = new DOMParser().parseFromString(html, "text/html");
  expect(scripts).toHaveLength(1);
  const listeners = new Set<(event: { origin: string }) => void>();
  const popup = {
    opener: { postMessage: vi.fn() },
    close: vi.fn(),
    addEventListener: (_: string, listener: (event: { origin: string }) => void) =>
      listeners.add(listener),
    removeEventListener: (_: string, listener: (event: { origin: string }) => void) =>
      listeners.delete(listener),
  };
  new Function("window", scripts[0].text)(popup);
  return { popup, answerFrom: (origin: string) => listeners.forEach((run) => run({ origin })) };
}

describe("GET /api/decap-oauth/callback", () => {
  beforeEach(() => {
    resetRateLimit();
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("GITHUB_OAUTH_CLIENT_ID", "test-client-id");
    vi.stubEnv("GITHUB_OAUTH_CLIENT_SECRET", "test-client-secret");
  });
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    ["the state differs", "code=c&state=abd", "decap_oauth_state=abc"],
    ["the state is only the start of the cookie", "code=c&state=ab", "decap_oauth_state=abc"],
    ["the state is missing", "code=c", "decap_oauth_state=abc"],
    ["the cookie is missing", "code=c&state=abc", "other=abc"],
    ["there are no cookies", "code=c&state=abc", ""],
  ])("answers 400 without contacting GitHub when %s", async (_, query, cookie) => {
    const response = await callback(query, cookie);

    expect(response.status).toBe(400);
    expect(await response.text()).toBe("Invalid state");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("answers 400 without contacting GitHub when the code is missing", async () => {
    const response = await callback("state=abc");

    expect(response.status).toBe(400);
    expect(await response.text()).toBe("Missing code");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("answers 500 and logs only the name when a setting is missing", async () => {
    vi.stubEnv("GITHUB_OAUTH_CLIENT_SECRET", "");
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await callback();

    expect(response.status).toBe(500);
    expect(await response.text()).toBe("OAuth is not configured");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(errorSpy.mock.calls.flat().join(" ")).toContain("GITHUB_OAUTH_CLIENT_SECRET");
    errorSpy.mockRestore();
  });

  it("exchanges the code for a token at GitHub", async () => {
    githubAnswers({ access_token: "test-token" });

    await callback("code=test-code&state=abc", "first=1; decap_oauth_state=abc; last=2");

    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://github.com/login/oauth/access_token");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({
      client_id: "test-client-id",
      client_secret: "test-client-secret",
      code: "test-code",
    });
  });

  it.each([
    ["GitHub's reason", { error: "bad_verification_code" }, "OAuth error: bad_verification_code"],
    ["an unknown error when GitHub gives no reason", {}, "OAuth error: unknown"],
  ])("answers 400 with %s", async (_, body, text) => {
    githubAnswers(body);

    const response = await callback();

    expect(response.status).toBe(400);
    expect(await response.text()).toBe(text);
  });

  it("gives the token only to a window of this site, then closes the popup", async () => {
    githubAnswers({ access_token: "test-token" });

    const response = await callback();
    const { popup, answerFrom } = runPopup(await response.text());

    expect(popup.opener.postMessage.mock.calls).toEqual([["authorizing:github", "*"]]);
    answerFrom("https://attacker.example");
    expect(popup.opener.postMessage).toHaveBeenCalledOnce();
    expect(popup.close).not.toHaveBeenCalled();
    answerFrom(ORIGIN);
    expect(popup.opener.postMessage).toHaveBeenLastCalledWith(
      'authorization:github:success:{"token":"test-token","provider":"github"}',
      ORIGIN,
    );
    expect(popup.close).toHaveBeenCalledOnce();
  });

  it("clears the state cookie after a login", async () => {
    githubAnswers({ access_token: "test-token" });

    const response = await callback();

    expect(response.headers.get("content-type")).toBe("text/html");
    expect(response.headers.get("set-cookie")).toBe(
      "decap_oauth_state=; Path=/api/decap-oauth; Max-Age=0",
    );
  });

  it("keeps markup inside a token from ending the script", async () => {
    githubAnswers({ access_token: "</script><script>alert(1)</script>&" });

    const html = await (await callback()).text();

    expect(html.match(/<\/script>/g)).toHaveLength(1);
    expect(html).toContain("\\u003c/script\\u003e\\u003cscript\\u003ealert(1)");
    expect(html).toContain("\\u0026");
  });

  it("never logs the token or the client secret", async () => {
    const spies = (["log", "info", "warn", "error", "debug"] as const).map((level) =>
      vi.spyOn(console, level).mockImplementation(() => {}),
    );

    githubAnswers({ access_token: "test-token" });
    await callback();
    githubAnswers({ error: "bad_verification_code" });
    await callback();

    expect(spies.flatMap((spy) => spy.mock.calls)).toEqual([]);
    spies.forEach((spy) => spy.mockRestore());
  });

  it("answers 429 from the eleventh request of one client", async () => {
    githubAnswers({ error: "bad_verification_code" });

    const statuses: number[] = [];
    for (let i = 0; i < 11; i++) statuses.push((await callback()).status);

    expect(statuses).toEqual([...Array(10).fill(400), 429]);
  });
});
