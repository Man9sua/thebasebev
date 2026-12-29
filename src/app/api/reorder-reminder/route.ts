import { REMINDER_WEEKS, scheduleReminder } from "@/lib/reorder-reminder";
import { checkSharedRateLimit, getRateLimiter, getRateLimitKey } from "@/lib/rate-limit";
import { getShopPaymentRuntime } from "@/lib/shop-payment-runtime";
import { workerEnvironment } from "@/lib/worker-env";

export const dynamic = "force-dynamic";
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

// From the thank-you page: the Stripe session id (already the private link to the order) and 2, 4 or 6 weeks.
export async function POST(request: Request) {
  const env = await workerEnvironment();
  const rate = await checkSharedRateLimit(`reorder:${getRateLimitKey(request)}`, getRateLimiter(env, "LEAD_RATE_LIMIT"));
  if (!rate.allowed) return json({ ok: false, error: { message: "Please wait a minute and try again." } }, 429);
  const body = await request.json().catch(() => null) as { sessionId?: unknown; weeks?: unknown } | null;
  const weeks = Number(body?.weeks);
  const sessionId = typeof body?.sessionId === "string" ? body.sessionId : "";
  if (!REMINDER_WEEKS.includes(weeks as 2) || !/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) return json({ ok: false, error: { message: "Please pick 2, 4 or 6 weeks." } }, 400);
  const runtime = await getShopPaymentRuntime();
  const order = await runtime.orders?.bySession(sessionId).catch(() => null);
  if (!order || !["paid", "fulfilled"].includes(order.state) || order.snapshot.kind !== "products" || !order.snapshot.customer.email) return json({ ok: false, error: { message: "We could not find this order." } }, 404);
  const items = order.snapshot.lines.filter((line) => line.kind === "products").map((line) => ({ slug: line.slug, flavor: line.flavor, quantity: line.quantity, name: line.name.replace(/\s+—\s+/, " ") }));
  const db = env.SHOP_ORDERS as Parameters<typeof scheduleReminder>[0] | undefined;
  if (!db || !items.length) return json({ ok: false, error: { message: "Reminders are not available right now." } }, 503);
  const due = await scheduleReminder(db, order.id, order.snapshot.customer.email.trim().toLowerCase(), order.snapshot.customer.name ?? "", items, weeks);
  return json({ ok: true, due: new Date(due).toISOString().slice(0, 10) });
}
