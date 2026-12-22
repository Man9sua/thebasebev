import { getShopPaymentRuntime } from "@/lib/shop-payment-runtime";
import { isAllowedStripeHost } from "@/lib/stripe-mode";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const runtime = await getShopPaymentRuntime();
  const allowed = isAllowedStripeHost(new URL(request.url), runtime);
  const ready = runtime.receiverReady && allowed;
  return Response.json({ ok: true, payment: { ready, mode: allowed ? runtime.mode : null,
    embedded: ready && runtime.publishableKey ? { publishableKey: runtime.publishableKey } : null } },
    { headers: { "Cache-Control": "no-store" } });
}
