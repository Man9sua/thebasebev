"use client";

import { useCart } from "@/components/cart/useCart";
import { SiteLink } from "@/components/site/SiteLink";
import { useCountryCode } from "@/components/site/useCountryCode";
import { SHOP_URL } from "@/lib/site-config";
import styles from "./LanguageShell.module.css";

export function LanguageCart({ label }: { label: string }) {
  const cart = useCart();
  const count = useCountryCode() === "AE" ? cart.items.reduce((sum, item) => sum + item.quantity, 0) : 0;
  return (
    <SiteLink href={`${SHOP_URL}?cart=open`} className={styles.cart} aria-label={`${label}: ${count}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Zm4 0V6.5a3 3 0 0 1 6 0V8" /></svg>
      {count > 0 && <span>{count}</span>}
    </SiteLink>
  );
}
