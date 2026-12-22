"use client";

import { CURRENCY_EVENT, useDisplayCurrency } from "@/components/shop/useDisplayCurrency";
import { useCountryCode } from "@/components/site/useCountryCode";
import {
  DISPLAY_CURRENCIES,
  saveDisplayCurrency,
  type DisplayCurrency,
} from "@/lib/display-currency";
import styles from "./CurrencyToggle.module.css";

/**
 * Only shown where prices are. In a distributor market the site quotes no
 * prices at all, so a currency control there would promise something the page
 * does not do.
 */
export function CurrencyToggle({ className }: { className?: string }) {
  const country = useCountryCode();
  const currency = useDisplayCurrency();

  if (country !== "AE") return null;

  function choose(next: DisplayCurrency) {
    saveDisplayCurrency(next);
    // Prices live in many components at once; one event re-reads them all
    // without threading a context through every page.
    window.dispatchEvent(new Event(CURRENCY_EVENT));
  }

  return (
    <span className={[styles.wrap, className].filter(Boolean).join(" ")} role="group" aria-label="Price currency">
      {DISPLAY_CURRENCIES.map((code) => (
        <button
          key={code}
          type="button"
          className={code === currency ? styles.on : styles.off}
          aria-pressed={code === currency}
          onClick={() => choose(code)}
        >
          {code}
        </button>
      ))}
    </span>
  );
}
