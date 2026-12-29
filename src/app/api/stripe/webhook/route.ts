import {
  handleStripeWebhook,
} from "@/lib/stripe-webhook";
import { getShopPaymentRuntime } from "@/lib/shop-payment-runtime";
import { createStripeClient } from "@/lib/stripe-client";
import { processPaidSession } from "@/lib/stripe-paid-order";
import { createPaidQuotation } from "@/lib/odoo-paid-order";
import { isStripeKey } from "@/lib/stripe-mode";
import { processExpiredSession } from "@/lib/stripe-expired-session";
import { deliverAbandonedCheckout, deliverManualPaidOrder, deliverPriceRequests, leadUpstreamFromEnv } from "@/lib/server-lead";
import { sendAbandonedCartEmail } from "@/lib/abandoned-cart";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const runtime = await getShopPaymentRuntime();
  const client = runtime.secretKey && isStripeKey(runtime.secretKey, runtime.mode) ? createStripeClient(runtime.secretKey) : null;
  return handleStripeWebhook(request, {
    mode: runtime.mode, liveOrigin: runtime.liveOrigin, liveAdditionalOrigins: runtime.liveAdditionalOrigins,
    webhookSecret: runtime.webhookSecret,
    processSession: client && runtime.orders && runtime.receiverReady ? id => processPaidSession(id, {
      mode: runtime.mode, orders: runtime.orders!, retrieveSession: client.retrieveSession, listLineItems: client.listLineItems,
      retrievePaymentIntent: client.retrievePaymentIntent,
      createQuotation: (order, session, paymentId) => createPaidQuotation(order, session, paymentId, runtime.odoo),
      deliverManualOrder: (order, session, paymentId) => deliverManualPaidOrder(order, session, paymentId, leadUpstreamFromEnv(runtime.environment)),
      deliverPriceRequests: (order, session) => deliverPriceRequests(order, session, leadUpstreamFromEnv(runtime.environment)),
    }) : undefined,
    processExpired: client && runtime.orders ? id => processExpiredSession(id, {
      mode: runtime.mode, orders: runtime.orders!, retrieveSession: client.retrieveSession,
      // The manager's lead first (its failure makes Stripe retry), then one reminder to the buyer (best effort, off unless switched on).
      deliverLead: async (order, session) => {
        const lead = await deliverAbandonedCheckout(order, session, leadUpstreamFromEnv(runtime.environment));
        await sendAbandonedCartEmail(order, session, runtime.environment);
        return lead;
      },
    }) : undefined,
  });
}
