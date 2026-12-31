import type Stripe from "stripe";
import { defaultFormName, toTildaLeadPayload } from "./lead-forms";
import { MAX_MESSAGE_LENGTH, validateLeadPayload } from "./leads";
import { formatShopMoney } from "./shop-payment";
import type { StoredOrder } from "./shop-order";
import { orderBuyer, orderShipping } from "./odoo-paid-order";
import { SITE_ORIGIN } from "./site-paths";

// Server-built leads from the checkout (abandoned carts, paid orders that need a manual quotation).
// They travel the same route as public forms: the Tilda field mapping, then LEAD_API_URL, then Odoo.
type LeadUpstream = { endpoint?: string; apiKey?: string };

export function leadUpstreamFromEnv(environment: Record<string, unknown> = process.env): LeadUpstream {
  const value = (name: string) => typeof environment[name] === "string" ? (environment[name] as string).trim() : undefined;
  return { endpoint: value("LEAD_API_URL"), apiKey: value("LEAD_API_KEY") };
}

function orderLines(order: StoredOrder) {
  return order.snapshot.lines.filter(line => line.kind !== "delivery")
    .map(line => `${line.name.replace(/\s+—\s+/, " ")} x ${line.quantity}`);
}

export async function deliverServerLead(input: Record<string, unknown>, upstream: LeadUpstream) {
  const validation = validateLeadPayload(input);
  if (!validation.ok) throw new Error("SERVER_LEAD_INVALID");
  if (!upstream.endpoint) throw new Error("SERVER_LEAD_NOT_CONFIGURED");
  const target = new URL(upstream.endpoint);
  if (target.protocol !== "https:" && target.hostname !== "localhost") throw new Error("SERVER_LEAD_NOT_CONFIGURED");
  const response = await fetch(target, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json", ...(upstream.apiKey ? { Authorization: `Bearer ${upstream.apiKey}` } : {}) },
    body: JSON.stringify(toTildaLeadPayload(validation.data, { requestId: crypto.randomUUID(), receivedAt: new Date().toISOString() })),
    cache: "no-store", signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`SERVER_LEAD_HTTP_${response.status}`);
}

function base(order: StoredOrder, session: Stripe.Checkout.Session) {
  const buyer = orderBuyer(order, session);
  const attribution = order.snapshot.attribution;
  const page = attribution?.currentPage ?? `${SITE_ORIGIN}/checkout`;
  return {
    buyer,
    payload: {
      formType: "order", formName: defaultFormName("order"),
      name: buyer.name || "Checkout customer", email: buyer.email, phone: buyer.phone || undefined,
      company: buyer.company || undefined, country: order.snapshot.country,
      landingPage: attribution?.landingPage ?? page, referrer: attribution?.referrer ?? "",
      utm_source: attribution?.utm_source ?? null, utm_medium: attribution?.utm_medium ?? null, utm_campaign: attribution?.utm_campaign ?? null,
      utm_content: attribution?.utm_content ?? null, utm_term: attribution?.utm_term ?? null,
      submissionPage: page, clientTimestamp: new Date().toISOString(), consent: true,
      order: { currency: "AED", total: order.snapshot.amounts.total / 100, items: order.snapshot.lines.filter(line => line.kind !== "delivery").map(line => ({
        name: line.name.replace(/\s+—\s+/, " "), sku: line.sku, quantity: line.quantity, unitPrice: line.unitAmount / 100 })) },
    },
  };
}

function message(lines: string[]) {
  const text = lines.filter(Boolean).join("\n");
  return text.length <= MAX_MESSAGE_LENGTH ? text : text.slice(0, MAX_MESSAGE_LENGTH);
}

// A Checkout Session expired unpaid after the customer typed an email: the manager follows up on WhatsApp.
export async function deliverAbandonedCheckout(order: StoredOrder, session: Stripe.Checkout.Session, upstream: LeadUpstream) {
  const { buyer, payload } = base(order, session);
  if (!buyer.email) return false;
  const shipping = orderShipping(order, session, buyer.name);
  await deliverServerLead({ ...payload, product: "Abandoned checkout",
    message: message([
      "Abandoned checkout: no payment within 1 hour. Please follow up on WhatsApp.",
      ...orderLines(order),
      `Total incl. VAT: ${formatShopMoney(order.snapshot.amounts.total)}`,
      shipping ? `Address: ${[shipping.line1, shipping.line2, shipping.city, shipping.state].filter(Boolean).join(", ")}` : "",
      buyer.businessType ? `Business: ${buyer.businessType}` : "",
      buyer.notes ? `Notes: ${buyer.notes}` : "",
      session.metadata?.price_requests ? `Price on request: ${session.metadata.price_requests}` : "",
      `Stripe session: ${session.id}`,
    ]) }, upstream);
  return true;
}

// Paid with a promotion code: the charged total differs from the quotation total, so the team creates the order by hand.
export async function deliverManualPaidOrder(order: StoredOrder, session: Stripe.Checkout.Session, paymentId: string, upstream: LeadUpstream) {
  const { buyer, payload } = base(order, session);
  const shipping = orderShipping(order, session, buyer.name);
  await deliverServerLead({ ...payload, product: "Paid order with promotion code",
    order: { ...payload.order, total: (session.amount_total ?? 0) / 100 },
    message: message([
      "PAID by card with a promotion code. Create the sales order manually in Odoo.",
      ...orderLines(order),
      `Charged: ${formatShopMoney(session.amount_total ?? 0)} (list total ${formatShopMoney(order.snapshot.amounts.total)}, discount ${formatShopMoney(session.total_details?.amount_discount ?? 0)})`,
      shipping ? `Delivery: ${[shipping.line1, shipping.line2, shipping.city, shipping.state].filter(Boolean).join(", ")}` : "",
      buyer.trn ? `TRN: ${buyer.trn}` : "",
      buyer.businessType ? `Business: ${buyer.businessType}` : "",
      buyer.notes ? `Notes: ${buyer.notes}` : "",
      `Stripe session: ${session.id}, payment: ${paymentId}`,
    ]) }, upstream);
}

// Basket lines without a price: the paid part went through Stripe, these need a quote on WhatsApp.
export async function deliverPriceRequests(order: StoredOrder, session: Stripe.Checkout.Session, upstream: LeadUpstream) {
  const { buyer, payload } = base(order, session);
  if (!buyer.email || !session.metadata?.price_requests) return;
  await deliverServerLead({ ...payload, product: "Price on request with a paid order",
    message: message([
      "PRICE ON REQUEST. Send a quote on WhatsApp for these products. The rest of the order is paid.",
      session.metadata.price_requests,
      buyer.phone ? `WhatsApp: ${buyer.phone}` : "",
      `Stripe session: ${session.id}`,
    ]) }, upstream);
}
