import { createStripeClient } from "@/lib/stripe-client";
import { checkStripeCheckoutRateLimit } from "@/lib/stripe-rate-limit";
import { getShopPaymentRuntime } from "@/lib/shop-payment-runtime";
import { handleSessionDetails } from "@/lib/stripe-session-details";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const rateLimit = checkStripeCheckoutRateLimit(request);
  if (!rateLimit.allowed) return Response.json({ ok: false, error: { code: "STRIPE_RATE_LIMITED", message: "Please try again shortly." } },
    { status: 429, headers: { "Cache-Control": "no-store", "Retry-After": String(rateLimit.retryAfterSeconds) } });
  const runtime = await getShopPaymentRuntime();
  const client = runtime.secretKey ? createStripeClient(runtime.secretKey) : null;
  return handleSessionDetails(request, {
    mode: runtime.mode, liveOrigin: runtime.liveOrigin, liveAdditionalOrigins: runtime.liveAdditionalOrigins, secretKey: runtime.secretKey,
    retrieveSession: id => client!.retrieveSession(id),
    updateSessionMetadata: (id, metadata) => client!.updateSessionMetadata(id, metadata),
  });
}
