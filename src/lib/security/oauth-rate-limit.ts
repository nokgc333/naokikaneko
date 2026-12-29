import { getClientIp } from "@/lib/security/client-ip";
import { checkRateLimit } from "@/lib/security/rate-limit";

const OAUTH_LIMIT = 10;
const OAUTH_WINDOW_MS = 10 * 60 * 1000;

/** The prefix keeps this count apart from the contact form's count for the same client. */
export function isOauthRateLimited(request: Request): boolean {
  return !checkRateLimit(`decap-oauth:${getClientIp(request)}`, OAUTH_LIMIT, OAUTH_WINDOW_MS);
}

export function rateLimitedResponse(): Response {
  return new Response("Too many requests", { status: 429 });
}
