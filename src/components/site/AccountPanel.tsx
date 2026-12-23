"use client";

import { useRef } from "react";
import { useCart } from "@/components/cart/useCart";
import { RepeatOrder } from "@/components/quick-order/RepeatOrder";
import { SITE_FACTS } from "@/content/site-facts";
import { ODOO_ACCOUNT_URL } from "@/lib/site-config";
import { ArrowUpRight, Bolt, ClipboardCheck, Cup, WhatsAppIcon } from "./Icons";
import { SiteLink } from "./SiteLink";
import { useCountryCode } from "./useCountryCode";
import { useOverlay } from "./useOverlay";
import styles from "./AccountPanel.module.css";

const WHATSAPP = `${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent("Hello The Base, I need help with my order.")}`;

// What a café comes back for: order the same, order from the list, find an invoice.
// The first two need no login. Orders and invoices live in the Odoo portal.
export function AccountPanel({ onClose }: { onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const dismiss = useRef<HTMLButtonElement>(null);
  const cart = useCart();
  const buying = useCountryCode() === "AE";
  useOverlay(true, onClose, panel, dismiss);

  return (
    <div className={styles.root}>
      <button type="button" className={styles.scrim} tabIndex={-1} aria-label="Close profile" onClick={onClose} />
      <div ref={panel} className={styles.panel} role="dialog" aria-modal="true" aria-labelledby="account-title" tabIndex={-1}>
        <div className={styles.head}>
          <h2 id="account-title" className={styles.title}>Profile</h2>
          <button ref={dismiss} type="button" className={styles.close} aria-label="Close profile" onClick={onClose}>×</button>
        </div>

        {buying && <RepeatOrder cart={cart.items} ready={cart.ready} compact />}

        <nav aria-label="Profile">
          <ul className={styles.links}>
            <li><SiteLink href="/quick-order" onClick={onClose}><Bolt size={22} /><span><strong>Quick order</strong>{buying ? "Every product on one list" : "Every product and price on one list"}</span></SiteLink></li>
            <li><a href={ODOO_ACCOUNT_URL} target="_blank" rel="noreferrer noopener"><ClipboardCheck size={22} /><span><strong>Orders and invoices</strong>Sign in to your account</span><ArrowUpRight size={18} /></a></li>
            <li><SiteLink href="/contacts?type=samples" onClick={onClose}><Cup size={22} /><span><strong>Free samples</strong>Taste a new flavour first</span></SiteLink></li>
            <li><a href={WHATSAPP} target="_blank" rel="noopener noreferrer" data-location="profile"><WhatsAppIcon size={22} /><span><strong>Help with an order</strong>Message us on WhatsApp</span></a></li>
          </ul>
        </nav>
      </div>
    </div>
  );
}
