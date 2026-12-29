// One email to a buyer who started checkout and did not pay: the same basket, one tap back.
// Sent once per expired Stripe session, after the manager's lead went out, only when
// ABANDONED_CART_EMAILS is "on", never to an address that asked to stop.
import type Stripe from "stripe";
import { orderBuyer } from "./odoo-paid-order";
import { orderQuery } from "./order-link";
import { formatShopMoney } from "./shop-payment";
import type { StoredOrder } from "./shop-order";
import { sendMail } from "./account/zeptomail";

export type OptOutDatabase = { prepare(sql: string): { bind(...values: (string | number)[]): { first<T>(): Promise<T | null>; run(): Promise<unknown> }; run?(): Promise<unknown> } };

const encoder = new TextEncoder();
const SITE = "https://thebasebev.com";
const escape = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

async function sign(secret: string, email: string) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const bytes = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(`stop|${email}`)));
  return btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export async function stopLink(secret: string, email: string) {
  return `${SITE}/api/email/stop?e=${encodeURIComponent(email)}&s=${await sign(secret, email)}`;
}

export async function validStop(secret: string, email: string, signature: string) {
  const wanted = await sign(secret, email);
  if (wanted.length !== signature.length) return false;
  let diff = 0;
  for (let i = 0; i < wanted.length; i++) diff |= wanted.charCodeAt(i) ^ signature.charCodeAt(i);
  return diff === 0;
}

async function table(db: OptOutDatabase) {
  await db.prepare("CREATE TABLE IF NOT EXISTS email_opt_out (email TEXT PRIMARY KEY, created_at INTEGER NOT NULL)").bind().run();
}

export async function optedOut(db: OptOutDatabase, email: string) {
  await table(db);
  return Boolean(await db.prepare("SELECT email FROM email_opt_out WHERE email = ?").bind(email).first());
}

export async function optOut(db: OptOutDatabase, email: string) {
  await table(db);
  await db.prepare("INSERT INTO email_opt_out (email, created_at) VALUES (?, ?) ON CONFLICT(email) DO NOTHING").bind(email, Date.now()).run();
}

export function cartEmail(order: StoredOrder, name: string, stop: string) {
  const lines = order.snapshot.lines.filter((line) => line.kind === "products");
  const query = orderQuery(lines.map(({ slug, flavor, quantity }) => ({ slug, flavor, quantity })));
  const link = `${SITE}/ae/quick-order${query ? `?${query}` : ""}`;
  const items = lines.map((line) => `${line.name.replace(/\s+—\s+/, " ")} × ${line.quantity}`);
  const hello = name ? `Hi ${name.split(" ")[0]},` : "Hi,";
  const subject = "Your The Base order is still in the basket";
  const text = [hello, "", "You started an order on thebasebev.com and did not finish it. Here it is, ready to pay:", "",
    ...items.map((item) => `- ${item}`), "", `Total ${formatShopMoney(order.snapshot.amounts.total)} incl. VAT and delivery`, "",
    `Open the basket: ${link}`, "", "Questions? Reply to this email or message us on WhatsApp +971 52 966 0133.", "", "The Base", "",
    `Do not want these emails: ${stop}`].join("\n");
  const html = `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#0e0e0e;max-width:560px">
<p>${escape(hello)}</p>
<p>You started an order on thebasebev.com and did not finish it. Here it is, ready to pay:</p>
<ul style="padding-left:18px">${items.map((item) => `<li>${escape(item)}</li>`).join("")}</ul>
<p>Total <strong>${escape(formatShopMoney(order.snapshot.amounts.total))}</strong> incl. VAT and delivery</p>
<p><a href="${escape(link)}" style="display:inline-block;padding:14px 28px;border-radius:100px;background:#e3141b;color:#fff;font-weight:700;text-decoration:none">Open my basket</a></p>
<p>Questions? Reply to this email or message us on WhatsApp +971 52 966 0133.</p>
<p style="color:#4b4340">The Base<br>thebasebev.com</p>
<p style="color:#4b4340;font-size:13px"><a href="${escape(stop)}" style="color:#4b4340">Do not send me these emails</a></p></div>`;
  return { subject, text, html, items: items.length };
}

/** Best effort: never throws, so the Stripe webhook and the manager's lead are not affected. */
export async function sendAbandonedCartEmail(order: StoredOrder, session: Stripe.Checkout.Session, environment: Record<string, unknown>) {
  try {
    const value = (name: string) => typeof environment[name] === "string" ? (environment[name] as string).trim() : "";
    if (value("ABANDONED_CART_EMAILS") !== "on" || order.snapshot.kind !== "products") return false;
    const token = value("ZEPTOMAIL_TOKEN"), secret = value("ACCOUNT_SESSION_SECRET");
    const db = environment.SHOP_ORDERS as OptOutDatabase | undefined;
    const buyer = orderBuyer(order, session);
    const email = buyer.email.trim().toLowerCase();
    if (!token || secret.length < 32 || !db || !email) return false;
    if (await optedOut(db, email)) return false;
    const mail = cartEmail(order, buyer.name, await stopLink(secret, email));
    if (!mail.items) return false;
    await sendMail({ token }, email, mail.subject, mail.text, mail.html);
    return true;
  } catch {
    return false;
  }
}
