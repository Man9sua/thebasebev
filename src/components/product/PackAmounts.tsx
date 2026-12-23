"use client";

import { getShopUnitAmount, formatShopMoney, SHOP_PAYMENT_PRICING, withVat } from "@/lib/shop-payment";
import { amountsFor, cartonFor, isPallet } from "@/lib/carton";
import styles from "./PackAmounts.module.css";

const FREE_FROM = SHOP_PAYMENT_PRICING.uaeDelivery?.freeFromSubtotal ?? Infinity;

/** One tap for the amounts the warehouse ships: a pack, half a box, a box, a pallet. */
export function PackAmounts({ line, quantity, onChange }: { line: string; quantity: number; onChange: (quantity: number) => void }) {
  const amounts = amountsFor(line);
  if (!amounts.length) return null;
  return (
    <div className={styles.amounts} role="group" aria-label="Ready amounts">
      {amounts.map(({ value, label }) => (
        <button key={value} type="button" aria-pressed={quantity === value} onClick={() => onChange(value)}>{label}</button>
      ))}
    </div>
  );
}

/** What the chosen amount costs, so nobody multiplies 20 packs in their head. */
export function AmountTotal({ line, flavour, quantity }: { line: string; flavour: string; quantity: number }) {
  const unit = getShopUnitAmount(line, undefined, flavour);
  if (quantity < 2 || unit === null) return null;
  const packs = `${quantity.toLocaleString("en-US")} ${cartonFor(line)?.unit === "pouch" ? "pouches" : "packs"}`;
  return (
    <p className={styles.total} role="status">
      {isPallet(line, quantity)
        ? `${packs}. We count a pallet together with delivery and send you the price.`
        : <>{packs}: <strong>{formatShopMoney(withVat(unit) * quantity)}</strong> incl. VAT{unit * quantity >= FREE_FROM && ", free delivery"}</>}
    </p>
  );
}

export const palletMessage = (name: string, quantity: number, page: string) =>
  `Hi, I need a price for a pallet of ${name}, ${quantity.toLocaleString("en-US")} packs. Page: https://thebasebev.com${page}`;
