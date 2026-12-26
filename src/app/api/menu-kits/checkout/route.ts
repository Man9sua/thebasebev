import { handleMenuKitCheckout } from "@/lib/menu-kit-checkout";
import { MENU_KIT_FILES } from "@/lib/menu-kit-files";
import { createStripeClient } from "@/lib/stripe-client";
import { checkStripeCheckoutRateLimit } from "@/lib/stripe-rate-limit";
import { getShopPaymentRuntime } from "@/lib/shop-payment-runtime";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const rateLimit = checkStripeCheckoutRateLimit(request);
  if (!rateLimit.allowed) return Response.json({ ok: false, error: { code: "RATE_LIMITED", message: "Too many requests. Try again shortly." } },
    { status: 429, headers: { "Cache-Control": "no-store", "Retry-After": String(rateLimit.retryAfterSeconds) } });
  const runtime = await getShopPaymentRuntime();
  return handleMenuKitCheckout(request, { mode: runtime.mode, liveOrigin: runtime.liveOrigin, liveAdditionalOrigins: runtime.liveAdditionalOrigins,
    secretKey: runtime.secretKey, createClient: createStripeClient, files: MENU_KIT_FILES });
}
