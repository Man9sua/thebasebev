import { getShopPaymentRuntime } from "@/lib/shop-payment-runtime";
import { workerEnvironment } from "@/lib/worker-env";
import { invoicePdfUrl, partnersFor, readAccount } from "./odoo-account";
import { CHALLENGE_COOKIE, CODE_TTL_MS, SESSION_COOKIE, SESSION_TTL_MS, checkChallenge, cookie, isEmail, makeChallenge, makeSession, newCode, normalEmail, readCookie, readSession } from "./session";
import { codeEmail, sendMail } from "./zeptomail";

const NO_STORE = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
const json = (body: unknown, status = 200, headers: Record<string, string> = {}) => Response.json(body, { status, headers: { ...NO_STORE, ...headers } });
const fail = (status: number, code: string, message: string) => json({ ok: false, error: { code, message } }, status);

async function config() {
  const env = await workerEnvironment();
  const value = (name: string) => typeof env[name] === "string" ? (env[name] as string).trim() : "";
  const runtime = await getShopPaymentRuntime();
  const secret = value("ACCOUNT_SESSION_SECRET");
  const token = value("ZEPTOMAIL_TOKEN");
  return { secret, token, odoo: runtime.odoo, ready: secret.length >= 32 && Boolean(token) && Boolean(runtime.odoo.apiKey) };
}

export async function handleAccountGet(request: Request) {
  const setup = await config();
  if (!setup.ready) return fail(503, "NOT_READY", "The account is not switched on yet.");
  const email = await readSession(setup.secret, readCookie(request, SESSION_COOKIE));
  if (!email) return json({ ok: true, signedIn: false });
  try {
    return json({ ok: true, signedIn: true, email, ...(await readAccount(setup.odoo, email)) });
  } catch {
    return fail(502, "ODOO_UNAVAILABLE", "We could not load your orders right now. Please try again in a minute.");
  }
}

export async function handleAccountPost(request: Request) {
  const setup = await config();
  if (!setup.ready) return fail(503, "NOT_READY", "The account is not switched on yet.");
  const body = await request.json().catch(() => null) as { action?: unknown; email?: unknown; code?: unknown } | null;
  const action = body?.action;

  if (action === "logout") {
    return json({ ok: true }, 200, { "Set-Cookie": cookie(SESSION_COOKIE, "", 0) });
  }

  if (action === "code") {
    const email = normalEmail(body?.email);
    if (!isEmail(email)) return fail(400, "EMAIL_INVALID", "Please check the email address.");
    // The same answer whether or not we know the email, so the form cannot be used to test addresses.
    const sent = json({ ok: true, sent: true });
    let known = false;
    try { known = (await partnersFor(setup.odoo, email)).companies.length > 0; } catch { return fail(502, "ODOO_UNAVAILABLE", "Sign-in is not available right now. Please try again in a minute."); }
    if (!known) return sent;
    const code = newCode();
    const mail = codeEmail(code);
    try { await sendMail({ token: setup.token }, email, mail.subject, mail.text, mail.html); } catch { return fail(502, "MAIL_FAILED", "We could not send the code. Please try again in a minute."); }
    sent.headers.append("Set-Cookie", cookie(CHALLENGE_COOKIE, await makeChallenge(setup.secret, email, code), CODE_TTL_MS));
    return sent;
  }

  if (action === "verify") {
    const code = typeof body?.code === "string" ? body.code.replace(/\D/g, "") : "";
    const email = await checkChallenge(setup.secret, readCookie(request, CHALLENGE_COOKIE), code);
    if (!email) return fail(400, "CODE_INVALID", "This code is wrong or has expired. Ask for a new one.");
    const response = json({ ok: true });
    response.headers.append("Set-Cookie", cookie(SESSION_COOKIE, await makeSession(setup.secret, email), SESSION_TTL_MS));
    response.headers.append("Set-Cookie", cookie(CHALLENGE_COOKIE, "", 0));
    return response;
  }

  return fail(400, "ACTION_INVALID", "Unknown action.");
}

export async function handleInvoice(request: Request) {
  const setup = await config();
  if (!setup.ready) return fail(503, "NOT_READY", "The account is not switched on yet.");
  const email = await readSession(setup.secret, readCookie(request, SESSION_COOKIE));
  if (!email) return fail(401, "SIGNED_OUT", "Please sign in again.");
  const id = Number(new URL(request.url).searchParams.get("id"));
  try {
    const url = await invoicePdfUrl(setup.odoo, email, id);
    return url ? new Response(null, { status: 302, headers: { ...NO_STORE, Location: url } }) : fail(404, "NOT_FOUND", "Invoice not found.");
  } catch {
    return fail(502, "ODOO_UNAVAILABLE", "We could not open this invoice right now.");
  }
}
