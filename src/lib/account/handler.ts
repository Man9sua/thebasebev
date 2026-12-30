import { getShopPaymentRuntime } from "@/lib/shop-payment-runtime";
import { workerEnvironment } from "@/lib/worker-env";
import { checkSharedRateLimit, getRateLimiter } from "@/lib/rate-limit";
import { allowCodeAttempt, type AttemptDatabase } from "./attempts";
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
  return { env, secret, token, odoo: runtime.odoo, ready: secret.length >= 32 && Boolean(token) && Boolean(runtime.odoo.apiKey) };
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// The database counts guesses for one challenge across all visitors. Without it the platform limiter does, less strictly.
async function mayTryCode(env: Record<string, unknown>, challenge: string) {
  const db = env.SHOP_ORDERS as AttemptDatabase | undefined;
  if (db && typeof db.prepare === "function") {
    try { return await allowCodeAttempt(db, challenge, CODE_TTL_MS); } catch (error) { console.error("account code attempts:", error instanceof Error ? error.message : "unknown"); }
  }
  return (await checkSharedRateLimit(`account-code:${challenge.slice(-43)}`, getRateLimiter(env, "LEAD_RATE_LIMIT"))).allowed;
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
    // The same answer, cookie included, whether or not we know the email, so the form cannot be used to test addresses.
    const sent = json({ ok: true, sent: true });
    let known = false;
    try { known = (await partnersFor(setup.odoo, email)).companies.length > 0; } catch { return fail(502, "ODOO_UNAVAILABLE", "Sign-in is not available right now. Please try again in a minute."); }
    const code = newCode();
    sent.headers.append("Set-Cookie", cookie(CHALLENGE_COOKIE, await makeChallenge(setup.secret, email, code), CODE_TTL_MS));
    if (!known) {
      // Nobody receives this code. The pause stands in for the time a real email takes to hand over.
      await pause(250 + crypto.getRandomValues(new Uint8Array(1))[0]! * 2);
      return sent;
    }
    const mail = codeEmail(code);
    try { await sendMail({ token: setup.token }, email, mail.subject, mail.text, mail.html); } catch { return fail(502, "MAIL_FAILED", "We could not send the code. Please try again in a minute."); }
    return sent;
  }

  if (action === "verify") {
    const code = typeof body?.code === "string" ? body.code.replace(/\D/g, "") : "";
    const challenge = readCookie(request, CHALLENGE_COOKIE);
    if (challenge && !(await mayTryCode(setup.env, challenge))) return fail(429, "CODE_LOCKED", "Too many tries with this code. Ask for a new one.");
    const email = await checkChallenge(setup.secret, challenge, code);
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
