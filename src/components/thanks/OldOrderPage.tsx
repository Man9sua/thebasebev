import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import styles from "./ThankYouPage.module.css";

const WHATSAPP = `${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent("Hello The Base, please check my order.")}`;

/**
 * The address the old site sent buyers to after an order.
 *
 * It used to say "Order confirmed" to anyone who opened it, paid or not. A paid
 * order is confirmed on /order/thanks, which checks the payment first. This
 * page now says only what is true for every visitor.
 */
export function OldOrderPage() {
  return (
    <main id="main" className={styles.page}>
      <div className={styles.inner}>
        <section className={styles.head} aria-labelledby="order-title">
          <span className={styles.label}>Orders</span>

          <h1 id="order-title" className={styles.title}>
            Your order
          </h1>

          <p className={styles.lead}>
            This page does not confirm an order. After payment you see the order number on the confirmation page. If you
            paid and did not see it, message us and we will check.
          </p>

          <div className={styles.actions}>
            <a className={`${styles.action} ${styles.actionInk}`} href={WHATSAPP} target="_blank" rel="noreferrer noopener" data-location="old_order_page">
              Ask on WhatsApp
            </a>
            <SiteLink href="/shop" className={`${styles.action} ${styles.actionOutline}`}>
              Go to the shop
            </SiteLink>
          </div>
        </section>

        <div className={styles.foot}>
          <span className={styles.footLabel}>Or write and call</span>
          <a className={styles.footLink} href={`mailto:${SITE_FACTS.email}`}>
            {SITE_FACTS.email}
          </a>
          <a className={styles.footLink} href={`tel:${SITE_FACTS.phones.sales.e164}`}>
            {SITE_FACTS.phones.sales.label}
          </a>
          <SiteLink href="/" className={`${styles.footLink} ${styles.home}`}>
            Back to home
          </SiteLink>
        </div>
      </div>
    </main>
  );
}
