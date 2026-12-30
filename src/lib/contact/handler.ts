import { Resend } from "resend";
import { z } from "zod";
import { contactFormSchema, type ContactFormData } from "@/lib/contact/schema";
import { buildContactMail, type ContactMail } from "@/lib/contact/mail";
import { CONTACT_ERROR_MESSAGES, type ContactResponseBody } from "@/lib/contact/api-types";
import { describeEnvProblem, loadContactMailEnv } from "@/lib/env";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { getClientIp } from "@/lib/security/client-ip";
import { BodyTooLargeError, readLimitedText } from "@/lib/security/request-body";

const MAX_BODY_BYTES = 16 * 1024;
const SEND_TIMEOUT_MS = 10_000;

export type SendMail = (mail: ContactMail, apiKey: string) => Promise<{ error: unknown }>;

const sendWithResend: SendMail = async (mail, apiKey) => {
  const { error } = await new Resend(apiKey).emails.send(mail);
  return { error };
};

/** Stops waiting for a silent provider. The message may still arrive after the visitor sees an error. */
async function sendInTime(
  send: SendMail,
  mail: ContactMail,
  apiKey: string,
): Promise<{ error: unknown }> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`No reply within ${SEND_TIMEOUT_MS} ms`)),
      SEND_TIMEOUT_MS,
    );
  });
  try {
    return await Promise.race([send(mail, apiKey), timeout]);
  } catch (cause) {
    return { error: new Error("Sending failed", { cause }) };
  } finally {
    clearTimeout(timer);
  }
}

function respond(body: ContactResponseBody, status: number): Response {
  return Response.json(body, { status });
}

type ParsedBody = { ok: true; data: ContactFormData } | { ok: false; response: Response };

async function parseBody(request: Request): Promise<ParsedBody> {
  let raw: unknown;
  try {
    raw = JSON.parse(await readLimitedText(request, MAX_BODY_BYTES));
  } catch (error) {
    const message =
      error instanceof BodyTooLargeError
        ? CONTACT_ERROR_MESSAGES.bodyTooLarge
        : CONTACT_ERROR_MESSAGES.malformed;
    return {
      ok: false,
      response: respond({ error: message }, error instanceof BodyTooLargeError ? 413 : 400),
    };
  }

  const parsed = contactFormSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, response: respond({ error: z.flattenError(parsed.error) }, 422) };
  }
  return { ok: true, data: parsed.data };
}

export async function handleContactRequest(
  request: Request,
  send: SendMail = sendWithResend,
): Promise<Response> {
  if (!checkRateLimit(getClientIp(request))) {
    return respond({ error: CONTACT_ERROR_MESSAGES.rateLimited }, 429);
  }

  const body = await parseBody(request);
  if (!body.ok) return body.response;

  // Answer like a success, so that a bot does not learn that it was caught.
  if (body.data.honeypot) return respond({ ok: true }, 200);

  const env = loadContactMailEnv();
  if (!env.ok) {
    console.error(`[api/contact] ${describeEnvProblem(env)}. Cannot send contact form email.`);
    return respond({ error: CONTACT_ERROR_MESSAGES.sendFailed }, 500);
  }

  const mail = buildContactMail(body.data, env.value);
  const { error } = await sendInTime(send, mail, env.value.RESEND_API_KEY);
  if (error) {
    console.error("[api/contact] The mail provider did not accept the message:", error);
    return respond({ error: CONTACT_ERROR_MESSAGES.sendFailed }, 500);
  }
  return respond({ ok: true }, 200);
}
