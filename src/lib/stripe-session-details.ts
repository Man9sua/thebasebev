import type Stripe from "stripe";
import { stripeApiError } from "./stripe-checkout";
import { CHECKOUT_PROTOCOL } from "./checkout-stripe-shape";
import { isAllowedStripeHost, isStripeKey, isStripeSessionId, stripeIntegration, type StripePolicy } from "./stripe-mode";

// Embedded Checkout collects contact and address; these order details come from our form and ride on session metadata.
const FIELDS = { business_type: 80, company: 160, trn: 64, notes: 500 } as const;
type Field = keyof typeof FIELDS;

export type SessionDetailsDependencies = StripePolicy & Readonly<{
  secretKey?: string;
  retrieveSession: (id: string) => Promise<Stripe.Checkout.Session>;
  updateSessionMetadata: (id: string, metadata: Record<string, string>) => Promise<unknown>;
}>;

export async function handleSessionDetails(request: Request, dependencies: SessionDetailsDependencies) {
  const url = new URL(request.url);
  const mode = dependencies.mode ?? "test";
  if (!isAllowedStripeHost(url, dependencies)) return stripeApiError(403, "STRIPE_HOST_REJECTED", "Checkout is unavailable on this hostname.");
  const origin = request.headers.get("origin");
  if (origin && origin !== url.origin) return stripeApiError(403, "CHECKOUT_ORIGIN_REJECTED", "The request origin is invalid.");
  let input: unknown;
  try {
    const body = await request.text();
    if (body.length > 4096) return stripeApiError(413, "PAYLOAD_TOO_LARGE", "The request body is too large.");
    input = JSON.parse(body);
  } catch { return stripeApiError(400, "INVALID_JSON", "The request body must be valid JSON."); }
  if (!input || typeof input !== "object" || Array.isArray(input)) return stripeApiError(422, "INVALID_DETAILS", "Please review the order details.");
  const { sessionId, details } = input as { sessionId?: unknown; details?: unknown };
  if (typeof sessionId !== "string" || !isStripeSessionId(sessionId, mode)) return stripeApiError(422, "INVALID_SESSION_ID", "The checkout session is invalid.");
  if (!details || typeof details !== "object" || Array.isArray(details)) return stripeApiError(422, "INVALID_DETAILS", "Please review the order details.");
  const metadata: Record<string, string> = {};
  for (const [key, value] of Object.entries(details)) {
    if (!Object.hasOwn(FIELDS, key) || typeof value !== "string" || value.length > FIELDS[key as Field]
      || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value)) return stripeApiError(422, "INVALID_DETAILS", "Please review the order details.");
    metadata[key] = value.trim();
  }
  const secretKey = dependencies.secretKey?.trim();
  if (!secretKey || !isStripeKey(secretKey, mode)) return stripeApiError(503, "STRIPE_NOT_CONFIGURED", "Secure checkout is not configured.");
  try {
    const session = await dependencies.retrieveSession(sessionId);
    if (session.id !== sessionId || session.metadata?.integration !== stripeIntegration(mode) || session.metadata.tb_protocol !== CHECKOUT_PROTOCOL)
      return stripeApiError(404, "CHECKOUT_NOT_FOUND", "The checkout session was not found.");
    if (session.status !== "open") return stripeApiError(409, "CHECKOUT_CLOSED", "This checkout is already closed.");
    await dependencies.updateSessionMetadata(sessionId, metadata);
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch { return stripeApiError(502, "STRIPE_UNAVAILABLE", "The order details could not be saved. Please try again."); }
}
