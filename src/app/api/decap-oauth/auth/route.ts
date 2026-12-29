import { describeEnvProblem, loadGithubOAuthEnv } from "@/lib/env";
import { isOauthRateLimited, rateLimitedResponse } from "@/lib/security/oauth-rate-limit";

// The repository is public, so writing to public repositories is all the editor needs.
const OAUTH_SCOPE = "public_repo";

/** Sends the editor to GitHub; the state cookie lets the callback check that this browser asked. */
export async function GET(request: Request) {
  if (isOauthRateLimited(request)) return rateLimitedResponse();

  const env = loadGithubOAuthEnv();
  if (!env.ok) {
    console.error(`[api/decap-oauth/auth] ${describeEnvProblem(env)}`);
    return new Response("OAuth is not configured", { status: 500 });
  }

  const url = new URL(request.url);
  const state = crypto.randomUUID();

  const authorizeUrl = new URL("https://github.com/login/oauth/authorize");
  authorizeUrl.searchParams.set("client_id", env.value.GITHUB_OAUTH_CLIENT_ID);
  authorizeUrl.searchParams.set("redirect_uri", `${url.origin}/api/decap-oauth/callback`);
  authorizeUrl.searchParams.set("scope", OAUTH_SCOPE);
  authorizeUrl.searchParams.set("state", state);

  const cookie = [
    `decap_oauth_state=${state}`,
    "HttpOnly",
    "SameSite=Lax",
    "Path=/api/decap-oauth",
    "Max-Age=600",
  ];
  // Browsers drop Secure cookies over plain http, which local development uses.
  if (url.protocol === "https:") cookie.push("Secure");

  return new Response(null, {
    status: 302,
    headers: { Location: authorizeUrl.toString(), "Set-Cookie": cookie.join("; ") },
  });
}
