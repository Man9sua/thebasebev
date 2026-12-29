// "Remind me to reorder": the buyer picks 2, 4 or 6 weeks on the thank-you page; on that day
// one email arrives with the same products and a button that rebuilds the basket.
// Stored in D1 (SHOP_ORDERS, table created on first use); sent by the Worker's daily cron.
import { optedOut, stopLink } from "./abandoned-cart";
import { orderQuery } from "./order-link";
import { sendMail } from "./account/zeptomail";

type Item = { slug: string; flavor: string; quantity: number; name: string };
type Row = { id: string; email: string; name: string; items: string };
export const REMINDER_WEEKS = [2, 4, 6] as const;

const SITE = "https://thebasebev.com";
const escape = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

type Db = { prepare(sql: string): { bind(...values: (string | number)[]): { all<T>(): Promise<{ results: T[] }>; first<T>(): Promise<T | null>; run(): Promise<unknown> } } };

async function table(db: Db) {
  await db.prepare("CREATE TABLE IF NOT EXISTS reorder_reminders (id TEXT PRIMARY KEY, email TEXT NOT NULL, name TEXT NOT NULL, items TEXT NOT NULL, due_at INTEGER NOT NULL, sent_at INTEGER, created_at INTEGER NOT NULL)").bind().run();
  await db.prepare("CREATE INDEX IF NOT EXISTS reorder_reminders_due ON reorder_reminders(sent_at, due_at)").bind().run();
}

/** One reminder per order; picking again changes the date. */
export async function scheduleReminder(db: Db, orderId: string, email: string, name: string, items: readonly Item[], weeks: number, now = Date.now()) {
  await table(db);
  const due = now + weeks * 7 * 24 * 60 * 60 * 1000;
  await db.prepare("INSERT INTO reorder_reminders (id, email, name, items, due_at, sent_at, created_at) VALUES (?, ?, ?, ?, ?, NULL, ?) ON CONFLICT(id) DO UPDATE SET due_at = excluded.due_at WHERE sent_at IS NULL")
    .bind(orderId, email, name, JSON.stringify(items), due, now).run();
  return due;
}

export function reminderEmail(name: string, items: readonly Item[], stop: string) {
  const query = orderQuery(items.map(({ slug, flavor, quantity }) => ({ slug, flavor, quantity })));
  const link = `${SITE}/ae/quick-order${query ? `?${query}` : ""}`;
  const lines = items.map((item) => `${item.name} × ${item.quantity}`);
  const hello = name ? `Hi ${name.split(" ")[0]},` : "Hi,";
  const subject = "Time to reorder your The Base ingredients";
  const text = [hello, "", "You asked us to remind you about your next order. Last time you took:", "",
    ...lines.map((line) => `- ${line}`), "", `Order the same again: ${link}`, "", "Prices are today's price list. Questions? Reply to this email or message us on WhatsApp +971 52 966 0133.", "", "The Base", "",
    `Do not want these emails: ${stop}`].join("\n");
  const html = `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#0e0e0e;max-width:560px">
<p>${escape(hello)}</p>
<p>You asked us to remind you about your next order. Last time you took:</p>
<ul style="padding-left:18px">${lines.map((line) => `<li>${escape(line)}</li>`).join("")}</ul>
<p><a href="${escape(link)}" style="display:inline-block;padding:14px 28px;border-radius:100px;background:#e3141b;color:#fff;font-weight:700;text-decoration:none">Order the same again</a></p>
<p>Prices are today's price list. Questions? Reply to this email or message us on WhatsApp +971 52 966 0133.</p>
<p style="color:#4b4340">The Base<br>thebasebev.com</p>
<p style="color:#4b4340;font-size:13px"><a href="${escape(stop)}" style="color:#4b4340">Do not send me these emails</a></p></div>`;
  return { subject, text, html };
}

/** Daily cron: sends what is due. Each row is marked sent before the next, so a crash never sends twice. */
export async function sendDueReminders(environment: Record<string, unknown>, now = Date.now()) {
  const value = (key: string) => typeof environment[key] === "string" ? (environment[key] as string).trim() : "";
  const db = environment.SHOP_ORDERS as Db | undefined;
  const token = value("ZEPTOMAIL_TOKEN"), secret = value("ACCOUNT_SESSION_SECRET");
  if (!db || !token || secret.length < 32) return 0;
  await table(db);
  const statement = db.prepare("SELECT id, email, name, items FROM reorder_reminders WHERE sent_at IS NULL AND due_at <= ? ORDER BY due_at LIMIT 50").bind(now);
  const rows = (await statement.all<Row>()).results ?? [];
  let sent = 0;
  for (const row of rows) {
    await db.prepare("UPDATE reorder_reminders SET sent_at = ? WHERE id = ? AND sent_at IS NULL").bind(now, row.id).run();
    try {
      if (await optedOut(db, row.email)) continue;
      const items = JSON.parse(row.items) as Item[];
      if (!items.length) continue;
      const mail = reminderEmail(row.name, items, await stopLink(secret, row.email));
      await sendMail({ token }, row.email, mail.subject, mail.text, mail.html);
      sent++;
    } catch { /* one bad row must not stop the rest */ }
  }
  return sent;
}
