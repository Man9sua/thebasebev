import { handleMenuKitDownload } from "@/lib/menu-kit-checkout";
import { MENU_KIT_FILES } from "@/lib/menu-kit-files";
import { createStripeClient } from "@/lib/stripe-client";
import { getShopPaymentRuntime } from "@/lib/shop-payment-runtime";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const runtime = await getShopPaymentRuntime();
  return handleMenuKitDownload(request, { mode: runtime.mode, liveOrigin: runtime.liveOrigin, liveAdditionalOrigins: runtime.liveAdditionalOrigins,
    secretKey: runtime.secretKey, createClient: createStripeClient, files: MENU_KIT_FILES });
}
