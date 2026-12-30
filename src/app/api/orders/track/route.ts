import { handleOrderLookup, handleOrderTrack, type TrackDependencies } from "@/lib/order-tracking";
import { createStripeClient } from "@/lib/stripe-client";
import { checkSharedRateLimit, getRateLimiter, getRateLimitKey } from "@/lib/rate-limit";
import { checkStripeCheckoutRateLimit } from "@/lib/stripe-rate-limit";
import { getShopPaymentRuntime } from "@/lib/shop-payment-runtime";
import { workerEnvironment } from "@/lib/worker-env";

export const dynamic = "force-dynamic";

async function dependencies(): Promise<TrackDependencies> {
  const runtime = await getShopPaymentRuntime();
  return { mode: runtime.mode, liveOrigin: runtime.liveOrigin, liveAdditionalOrigins: runtime.liveAdditionalOrigins,
    orders: runtime.orders, secretKey: runtime.secretKey, odoo: runtime.odoo,
    retrieveSession: (key, sessionId) => createStripeClient(key).retrieveSession(sessionId) };
}

function tooMany(retryAfterSeconds: number) {
  return Response.json({ ok: false, error: { code: "RATE_LIMITED", message: "Please wait a moment and try again." } },
    { status: 429, headers: { "Cache-Control": "no-store", "Retry-After": String(retryAfterSeconds) } });
}

function limited(request: Request) {
  const rateLimit = checkStripeCheckoutRateLimit(request);
  return rateLimit.allowed ? null : tooMany(rateLimit.retryAfterSeconds);
}

export async function GET(request: Request) {
  return limited(request) ?? handleOrderTrack(request, await dependencies());
}

// Looking an order up by number and email is where guessing is possible, so it uses the platform limit, shared by all isolates.
export async function POST(request: Request) {
  const rate = await checkSharedRateLimit(`track:${getRateLimitKey(request)}`, getRateLimiter(await workerEnvironment(), "LEAD_RATE_LIMIT"));
  if (!rate.allowed) return tooMany(rate.retryAfterSeconds);
  return handleOrderLookup(request, await dependencies());
}
