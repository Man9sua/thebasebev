import { handleOrderLookup, handleOrderTrack, type TrackDependencies } from "@/lib/order-tracking";
import { createStripeClient } from "@/lib/stripe-client";
import { checkStripeCheckoutRateLimit } from "@/lib/stripe-rate-limit";
import { getShopPaymentRuntime } from "@/lib/shop-payment-runtime";

export const dynamic = "force-dynamic";

async function dependencies(): Promise<TrackDependencies> {
  const runtime = await getShopPaymentRuntime();
  return { mode: runtime.mode, liveOrigin: runtime.liveOrigin, liveAdditionalOrigins: runtime.liveAdditionalOrigins,
    orders: runtime.orders, secretKey: runtime.secretKey, odoo: runtime.odoo,
    retrieveSession: (key, sessionId) => createStripeClient(key).retrieveSession(sessionId) };
}

function limited(request: Request) {
  const rateLimit = checkStripeCheckoutRateLimit(request);
  return rateLimit.allowed ? null : Response.json({ ok: false, error: { code: "RATE_LIMITED", message: "Please wait a moment and try again." } },
    { status: 429, headers: { "Cache-Control": "no-store", "Retry-After": String(rateLimit.retryAfterSeconds) } });
}

export async function GET(request: Request) {
  return limited(request) ?? handleOrderTrack(request, await dependencies());
}

export async function POST(request: Request) {
  return limited(request) ?? handleOrderLookup(request, await dependencies());
}
