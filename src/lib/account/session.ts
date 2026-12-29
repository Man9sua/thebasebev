// Sign-in for the customer account, without passwords and without a database.
// 1. The buyer gives an email; we mail a 6-digit code and set a short "challenge" cookie
//    that holds the email, the expiry and an HMAC over (email, expiry, code).
// 2. The buyer types the code; the server recomputes the HMAC and, if it matches, sets the
//    session cookie: email and expiry, signed. Nothing here is readable by page scripts.

const encoder = new TextEncoder();
export const CHALLENGE_COOKIE = "tbb_acct_challenge";
export const SESSION_COOKIE = "tbb_acct";
export const CODE_TTL_MS = 10 * 60 * 1000;
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const b64 = (bytes: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
const unb64 = (text: string) => { try { return atob(text.replaceAll("-", "+").replaceAll("_", "/")); } catch { return ""; } };

async function hmac(secret: string, message: string) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64(await crypto.subtle.sign("HMAC", key, encoder.encode(message)));
}

function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export const normalEmail = (value: unknown) => typeof value === "string" ? value.trim().toLowerCase() : "";
export const isEmail = (value: string) => value.length <= 254 && /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(value);

export function newCode() {
  const n = crypto.getRandomValues(new Uint32Array(1))[0]! % 1_000_000;
  return String(n).padStart(6, "0");
}

export async function makeChallenge(secret: string, email: string, code: string, now = Date.now()) {
  const expires = now + CODE_TTL_MS;
  const payload = `${email}|${expires}`;
  return `${b64(encoder.encode(payload))}.${await hmac(secret, `challenge|${payload}|${code}`)}`;
}

export async function checkChallenge(secret: string, cookie: string | undefined, code: string, now = Date.now()) {
  if (!cookie || !/^\d{6}$/.test(code)) return null;
  const [body, sig] = cookie.split(".");
  if (!body || !sig) return null;
  const payload = unb64(body);
  const [email, expires] = payload.split("|");
  if (!email || !expires || Number(expires) < now) return null;
  return same(sig, await hmac(secret, `challenge|${payload}|${code}`)) ? email : null;
}

export async function makeSession(secret: string, email: string, now = Date.now()) {
  const payload = `${email}|${now + SESSION_TTL_MS}`;
  return `${b64(encoder.encode(payload))}.${await hmac(secret, `session|${payload}`)}`;
}

export async function readSession(secret: string, cookie: string | undefined, now = Date.now()) {
  if (!cookie) return null;
  const [body, sig] = cookie.split(".");
  if (!body || !sig) return null;
  const payload = unb64(body);
  const [email, expires] = payload.split("|");
  if (!email || !expires || Number(expires) < now) return null;
  return same(sig, await hmac(secret, `session|${payload}`)) ? email : null;
}

export function readCookie(request: Request, name: string) {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return undefined;
}

export function cookie(name: string, value: string, maxAgeMs: number) {
  return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${Math.max(0, Math.floor(maxAgeMs / 1000))}`;
}
