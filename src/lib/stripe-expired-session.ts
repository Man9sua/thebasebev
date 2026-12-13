import type Stripe from "stripe";
import type { OrderStore } from "./shop-order";
import { CHECKOUT_PROTOCOL } from "./checkout-stripe-shape";
import { isStripeSessionId, stripeIntegration, type StripeMode } from "./stripe-mode";

export type ExpiredSessionDependencies = {
  mode?: StripeMode;
  orders: OrderStore;
  retrieveSession(id: string): Promise<Stripe.Checkout.Session>;
  deliverLead(order: NonNullable<Awaited<ReturnType<OrderStore["get"]>>>, session: Stripe.Checkout.Session): Promise<boolean>;
};

// One lead per expired session: the order row moves from pending to expired only after the lead is delivered,
// so a failed delivery is retried by Stripe and a delivered one is never sent twice.
export async function processExpiredSession(sessionId: string, dependencies: ExpiredSessionDependencies) {
  const mode = dependencies.mode ?? "test";
  if (!isStripeSessionId(sessionId, mode)) throw new Error("PAYMENT_MODE_MISMATCH");
  const session = await dependencies.retrieveSession(sessionId);
  if (session.id !== sessionId || session.metadata?.integration !== stripeIntegration(mode) || session.metadata.tb_protocol !== CHECKOUT_PROTOCOL
    || session.status !== "expired" || session.payment_status === "paid") return { processed: false, ignored: true };
  const order = await dependencies.orders.get(session.metadata.tb_order_id ?? "");
  if (!order || order.hash !== session.metadata.tb_snapshot_hash || order.state !== "pending") return { processed: false, ignored: true };
  const lead = await dependencies.deliverLead(order, session);
  await dependencies.orders.expire?.(order.id);
  return { processed: true, lead };
}
