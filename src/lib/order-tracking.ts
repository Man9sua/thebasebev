import type Stripe from "stripe";
import type { OdooPaymentConfig } from "./odoo-paid-order";
import type { OrderStore, StoredOrder } from "./shop-order";
import { isAllowedStripeHost, isStripeKey, isStripeSessionId, stripeSessionMode, type StripePolicy } from "./stripe-mode";

// Order tracking for buyers, like a delivery app: the Stripe session id is the private link to an order
// (the thank-you page already uses it), the steps come from Odoo (sale order and its delivery).

export type TrackStepKey = "paid" | "confirmed" | "preparing" | "delivered";
export type TrackStep = Readonly<{ key: TrackStepKey; label: string; done: boolean; at: string | null }>;
export type TrackedOrder = Readonly<{
  sessionId: string; name: string | null; placedAt: string; total: number; testMode: boolean;
  items: readonly { name: string; quantity: number }[]; city: string | null; steps: readonly TrackStep[];
  cancelled: boolean; source: "odoo" | "site";
}>;
export type OdooOrderStatus = Readonly<{ state: string; confirmedAt: string | null; picking: { state: string; scheduled: string | null; done: string | null } | null }>;
export type TrackDependencies = StripePolicy & Readonly<{
  orders?: OrderStore;
  secretKey?: string;
  odoo: OdooPaymentConfig;
  readOdooStatus?: (orderId: number, config: OdooPaymentConfig) => Promise<OdooOrderStatus | null>;
  retrieveSession?: (secretKey: string, sessionId: string) => Promise<Stripe.Checkout.Session>;
}>;

const NO_STORE = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
const fail = (status: number, code: string, message: string) => Response.json({ ok: false, error: { code, message } }, { status, headers: NO_STORE });
const iso = (value: unknown) => typeof value === "string" && value ? new Date(value.replace(" ", "T") + (value.includes("Z") ? "" : "Z")).toISOString() : null;

async function odooCall(config: OdooPaymentConfig, model: string, ids: number[], fields: string[]) {
  const response = await fetch(new URL(`/json/2/${model}/read`, config.url), {
    method: "POST", redirect: "manual", signal: AbortSignal.timeout(8_000),
    headers: { Authorization: `bearer ${config.apiKey}`, "Content-Type": "application/json", ...(config.database ? { "X-Odoo-Database": config.database } : {}) },
    body: JSON.stringify({ ids, fields }),
  });
  if (!response.ok) throw new Error(`ODOO_HTTP_${response.status}`);
  const rows = await response.json();
  if (!Array.isArray(rows)) throw new Error("ODOO_READ_INVALID");
  return rows as Record<string, unknown>[];
}

// Reads the sale order and its outgoing delivery. Any failure returns null and the page falls back to what the site knows.
export async function readOdooOrderStatus(orderId: number, config: OdooPaymentConfig): Promise<OdooOrderStatus | null> {
  try {
    if (new URL(config.url).origin !== "https://odoo.thebasebev.com" || !config.apiKey) return null;
    const [order] = await odooCall(config, "sale.order", [orderId], ["state", "date_order", "picking_ids"]);
    if (!order || typeof order.state !== "string") return null;
    const pickingIds = Array.isArray(order.picking_ids) ? order.picking_ids.filter((id): id is number => Number.isSafeInteger(id)) : [];
    let picking: OdooOrderStatus["picking"] = null;
    if (pickingIds.length) {
      const rows = await odooCall(config, "stock.picking", pickingIds, ["state", "scheduled_date", "date_done", "picking_type_code"]);
      const outgoing = rows.filter(row => row.picking_type_code === "outgoing" && row.state !== "cancel");
      const pick = outgoing.find(row => row.state !== "done") ?? outgoing.at(-1);
      if (pick && typeof pick.state === "string") picking = { state: pick.state, scheduled: iso(pick.scheduled_date), done: iso(pick.date_done) };
    }
    return { state: order.state, confirmedAt: order.state === "sale" || order.state === "done" ? iso(order.date_order) : null, picking };
  } catch {
    return null;
  }
}

export function buildTrackedOrder(order: StoredOrder, status: OdooOrderStatus | null): TrackedOrder {
  const placedAt = new Date(order.createdAt).toISOString();
  const paid = order.state === "paid" || order.state === "fulfilled";
  const confirmed = status ? status.state === "sale" || status.state === "done" : order.state === "fulfilled";
  const pickState = status?.picking?.state ?? "";
  const preparing = ["assigned", "done"].includes(pickState);
  const delivered = pickState === "done";
  const steps: TrackStep[] = [
    { key: "paid", label: "Payment received", done: paid, at: paid ? placedAt : null },
    { key: "confirmed", label: "Order confirmed", done: confirmed, at: status?.confirmedAt ?? null },
    { key: "preparing", label: "Packed, ready for delivery", done: preparing, at: preparing ? status?.picking?.scheduled ?? null : null },
    { key: "delivered", label: "Delivered", done: delivered, at: status?.picking?.done ?? null },
  ];
  const customer = order.snapshot.customer;
  return {
    sessionId: order.sessionId ?? "", name: order.odooOrderName, placedAt, total: order.snapshot.amounts.total, testMode: order.snapshot.mode !== "live",
    items: order.snapshot.lines.filter(line => line.kind !== "delivery").map(line => ({ name: line.name, quantity: line.quantity })),
    city: customer.city || customer.emirate || null, steps, cancelled: status?.state === "cancel", source: status ? "odoo" : "site",
  };
}

async function tracked(order: StoredOrder, dependencies: TrackDependencies) {
  const status = order.odooOrderId ? await (dependencies.readOdooStatus ?? readOdooOrderStatus)(order.odooOrderId, dependencies.odoo) : null;
  return Response.json({ ok: true, order: buildTrackedOrder(order, status) }, { headers: NO_STORE });
}

// GET /api/orders/track?session_id=cs_... : the private link from the thank-you page, the email or this browser.
export async function handleOrderTrack(request: Request, dependencies: TrackDependencies) {
  const url = new URL(request.url);
  if (!isAllowedStripeHost(url, dependencies)) return fail(403, "HOST_REJECTED", "Order tracking is not available here.");
  const sessionId = url.searchParams.get("session_id") ?? "";
  const mode = stripeSessionMode(sessionId);
  if (!mode || mode !== (dependencies.mode ?? "test") || !isStripeSessionId(sessionId, mode)) return fail(400, "INVALID_LINK", "This tracking link is not valid.");
  if (!dependencies.orders) return fail(503, "TRACKING_UNAVAILABLE", "Order tracking is not available right now.");
  const order = await dependencies.orders.bySession(sessionId);
  if (!order || (order.state !== "paid" && order.state !== "fulfilled")) return fail(404, "ORDER_NOT_FOUND", "We could not find a paid order for this link.");
  return tracked(order, dependencies);
}

const normalEmail = (value: unknown) => typeof value === "string" ? value.trim().toLowerCase() : "";

// POST /api/orders/track {order, email}: find an order by its number and the email used at checkout.
export async function handleOrderLookup(request: Request, dependencies: TrackDependencies) {
  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  if (!isAllowedStripeHost(url, dependencies) || (origin && origin !== url.origin)) return fail(403, "ORIGIN_REJECTED", "The request origin is invalid.");
  const text = await request.text();
  if (text.length > 1024) return fail(413, "PAYLOAD_TOO_LARGE", "The request is too large.");
  let body: { order?: unknown; email?: unknown } | null = null;
  try { body = JSON.parse(text); } catch { return fail(400, "INVALID_JSON", "The request is invalid."); }
  const name = typeof body?.order === "string" ? body.order.trim().toUpperCase() : "";
  const email = normalEmail(body?.email);
  if (!/^S\d{3,10}$/.test(name) || !email.includes("@")) return fail(400, "INVALID_INPUT", "Enter the order number (like S00123) and your email.");
  const notFound = () => fail(404, "ORDER_NOT_FOUND", "No order matches this number and email.");
  if (!dependencies.orders?.byOrderName) return fail(503, "TRACKING_UNAVAILABLE", "Order tracking is not available right now.");
  const order = await dependencies.orders.byOrderName(name);
  if (!order?.sessionId || (order.state !== "paid" && order.state !== "fulfilled")) return notFound();
  let checkoutEmail = normalEmail(order.snapshot.customer.email);
  if (!checkoutEmail && dependencies.secretKey && dependencies.retrieveSession && isStripeKey(dependencies.secretKey, dependencies.mode ?? "test")) {
    try { checkoutEmail = normalEmail((await dependencies.retrieveSession(dependencies.secretKey, order.sessionId)).customer_details?.email); } catch { /* treated as no match */ }
  }
  if (!checkoutEmail || checkoutEmail !== email) return notFound();
  return tracked(order, dependencies);
}
