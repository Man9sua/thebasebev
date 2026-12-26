import type Stripe from "stripe";
import { findMenuKit, menuKitIntegration } from "@/data/menu-kits";
import { isAllowedStripeHost, isStripeKey, isStripeSessionId, type StripeMode, type StripePolicy } from "./stripe-mode";

export type MenuKitClient = Readonly<{
  createSession: (params: Stripe.Checkout.SessionCreateParams, options: Stripe.RequestOptions) => Promise<{ id: string; url: string | null }>;
  retrieveSession: (id: string) => Promise<Stripe.Checkout.Session>;
}>;
export type MenuKitDependencies = StripePolicy & Readonly<{
  secretKey?: string;
  createClient: (secretKey: string) => MenuKitClient;
  files: Readonly<Record<string, () => Promise<string>>>;
}>;

const NO_STORE = { "Cache-Control": "no-store" };

function error(status: number, code: string, message: string) {
  return Response.json({ ok: false, error: { code, message } }, { status, headers: NO_STORE });
}

function ready(url: URL, dependencies: MenuKitDependencies) {
  const mode: StripeMode = dependencies.mode ?? "test";
  if (!isAllowedStripeHost(url, dependencies)) return null;
  if (!dependencies.secretKey || !isStripeKey(dependencies.secretKey, mode)) return null;
  return { mode, client: dependencies.createClient(dependencies.secretKey) };
}

export async function handleMenuKitCheckout(request: Request, dependencies: MenuKitDependencies) {
  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  if (origin && origin !== url.origin) return error(403, "ORIGIN_REJECTED", "The request origin is invalid.");
  const stripe = ready(url, dependencies);
  if (!stripe) return error(503, "PAYMENTS_UNAVAILABLE", "Online payment is not available right now.");
  const text = await request.text();
  if (text.length > 1024) return error(413, "PAYLOAD_TOO_LARGE", "The request is too large.");
  let body: unknown;
  try { body = JSON.parse(text); } catch { return error(400, "INVALID_JSON", "The request is invalid."); }
  const kit = findMenuKit((body as { kit?: unknown } | null)?.kit);
  if (!kit || kit.price === null) return error(400, "INVALID_KIT", "This kit is not on sale.");
  const back = `${url.origin}/ae/menu-kits`;
  const session = await stripe.client.createSession({
    mode: "payment",
    line_items: [{ quantity: 1, price_data: { currency: "aed", unit_amount: kit.price, product_data: { name: `The Base ${kit.title} (PDF)` } } }],
    success_url: `${back}?session_id={CHECKOUT_SESSION_ID}#download`,
    cancel_url: `${back}#kits`,
    customer_creation: "if_required",
    metadata: { integration: menuKitIntegration(stripe.mode), kit: kit.slug },
    payment_intent_data: { metadata: { integration: menuKitIntegration(stripe.mode), kit: kit.slug } },
  }, { idempotencyKey: `kit-${kit.slug}-${crypto.randomUUID()}` });
  if (!session.url) return error(502, "CHECKOUT_UNAVAILABLE", "The payment page did not open. Try again.");
  return Response.json({ ok: true, url: session.url }, { headers: NO_STORE });
}

export async function handleMenuKitDownload(request: Request, dependencies: MenuKitDependencies) {
  const url = new URL(request.url);
  const stripe = ready(url, dependencies);
  if (!stripe) return error(503, "PAYMENTS_UNAVAILABLE", "Downloads are not available right now.");
  const id = url.searchParams.get("session_id") ?? "";
  if (!isStripeSessionId(id, stripe.mode)) return error(400, "INVALID_SESSION", "This download link is not valid.");
  let session: Stripe.Checkout.Session;
  try { session = await stripe.client.retrieveSession(id); } catch { return error(404, "SESSION_NOT_FOUND", "This download link is not valid."); }
  const kit = findMenuKit(session.metadata?.kit);
  if (session.id !== id || session.metadata?.integration !== menuKitIntegration(stripe.mode) || session.livemode !== (stripe.mode === "live")
    || !kit || !kit.file || !dependencies.files[kit.slug]) return error(404, "SESSION_NOT_FOUND", "This download link is not valid.");
  if (session.status !== "complete" || session.payment_status !== "paid") return error(402, "NOT_PAID", "The payment is not complete yet.");
  if (url.searchParams.get("check") === "1") return Response.json({ ok: true, title: kit.title }, { headers: NO_STORE });
  const bytes = Uint8Array.from(atob(await dependencies.files[kit.slug]()), (char) => char.charCodeAt(0));
  return new Response(bytes, { headers: { ...NO_STORE, "Content-Type": "application/pdf",
    "Content-Disposition": `attachment; filename="${kit.file}"`, "X-Robots-Tag": "noindex" } });
}
