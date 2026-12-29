import { describeEnvProblem, loadGithubOAuthEnv } from "@/lib/env";
import { isOauthRateLimited, rateLimitedResponse } from "@/lib/security/oauth-rate-limit";
import { safeEqual } from "@/lib/security/timing-safe";

/** Escapes the characters that could end the script element or start markup inside it. */
function toInlineScriptJson(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

function getCookie(request: Request, name: string): string | undefined {
  const match = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));
  return match?.slice(name.length + 1);
}

/** The popup page: it greets the editor window, then sends the token only to this site's origin. */
function buildPopupPage(origin: string, accessToken: string): string {
  const result = JSON.stringify({ token: accessToken, provider: "github" });

  return `
    <!doctype html>
    <html><body>
    <p>Login successful. This window will close automatically.</p>
    <script>
      (function() {
        var expectedOrigin = ${toInlineScriptJson(origin)};
        var payload = ${toInlineScriptJson(`authorization:github:success:${result}`)};
        function receiveMessage(e) {
          if (e.origin !== expectedOrigin) {
            return;
          }
          window.opener.postMessage(payload, e.origin);
          window.removeEventListener('message', receiveMessage, false);
          window.close();
        }
        window.addEventListener('message', receiveMessage, false);
        window.opener.postMessage('authorizing:github', '*');
      })();
    </script>
    </body></html>
  `;
}

export async function GET(request: Request) {
  if (isOauthRateLimited(request)) return rateLimitedResponse();

  const url = new URL(request.url);
  const state = url.searchParams.get("state");
  const cookieState = getCookie(request, "decap_oauth_state");
  if (!state || !cookieState || !safeEqual(state, cookieState)) {
    return new Response("Invalid state", { status: 400 });
  }

  const code = url.searchParams.get("code");
  if (!code) return new Response("Missing code", { status: 400 });

  const env = loadGithubOAuthEnv();
  if (!env.ok) {
    console.error(`[api/decap-oauth/callback] ${describeEnvProblem(env)}`);
    return new Response("OAuth is not configured", { status: 500 });
  }

  const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: env.value.GITHUB_OAUTH_CLIENT_ID,
      client_secret: env.value.GITHUB_OAUTH_CLIENT_SECRET,
      code,
    }),
  });
  const { access_token: accessToken, error } = await tokenResponse.json();
  if (error || !accessToken) {
    return new Response(`OAuth error: ${error ?? "unknown"}`, { status: 400 });
  }

  return new Response(buildPopupPage(url.origin, accessToken), {
    headers: {
      "Content-Type": "text/html",
      "Set-Cookie": "decap_oauth_state=; Path=/api/decap-oauth; Max-Age=0",
    },
  });
}
