"use client";

import { getShopUnitAmount, formatShopMoney, lineInclVat, SHOP_PAYMENT_PRICING } from "@/lib/shop-payment";
import { amountsFor, cartonFor, isPallet } from "@/lib/carton";
import { PACK_AMOUNT_TEXT } from "@/i18n/client-text";
import styles from "./PackAmounts.module.css";

const FREE_FROM = SHOP_PAYMENT_PRICING.uaeDelivery?.freeFromSubtotal ?? Infinity;

type Text = typeof PACK_AMOUNT_TEXT;
const count = (value: number) => value.toLocaleString("en-US");

/** One tap for the amounts the warehouse ships: a pack, half a box, a box, a pallet. */
export function PackAmounts({ line, quantity, onChange, text = PACK_AMOUNT_TEXT }: { line: string; quantity: number; onChange: (quantity: number) => void; text?: Text }) {
  const amounts = amountsFor(line);
  if (!amounts.length) return null;
  return (
    <div className={styles.amounts} role="group" aria-label={text.title}>
      {amounts.map(({ value, kind }) => (
        <button key={value} type="button" aria-pressed={quantity === value} onClick={() => onChange(value)}>{text[kind].replace("{n}", count(value))}</button>
      ))}
    </div>
  );
}

/** What the chosen amount costs, so nobody multiplies 20 packs in their head. */
export function AmountTotal({ line, flavour, quantity, text = PACK_AMOUNT_TEXT }: { line: string; flavour: string; quantity: number; text?: Text }) {
  const unit = getShopUnitAmount(line, undefined, flavour);
  if (quantity < 2 || unit === null) return null;
  const packs = (cartonFor(line)?.unit === "pouch" ? text.pouches : text.packs).replace("{n}", count(quantity));
  const [before, after] = text.total.replace("{packs}", packs).split("{sum}");
  return (
    <p className={styles.total} role="status">
      {isPallet(line, quantity)
        ? text.quote.replace("{packs}", packs)
        : <>{before}<strong>{formatShopMoney(lineInclVat(unit, quantity))}</strong>{after}{unit * quantity >= FREE_FROM && `, ${text.free}`}</>}
    </p>
  );
}

export const palletMessage = (name: string, quantity: number, page: string) =>
  `Hi, I need a price for a pallet of ${name}, ${quantity.toLocaleString("en-US")} packs. Page: https://thebasebev.com${page}`;
