"use client";

import { DISTRIBUTOR_MARKETS } from "@/data/distributor-markets";
import { countryCodeFromPath, switchCountryPath } from "@/lib/country-paths";
import { saveMarketPreference } from "@/lib/market-preference";
import { useCountryCode } from "@/components/site/useCountryCode";
import styles from "./MarketSwitcher.module.css";

/**
 * Choosing a market by hand.
 *
 * The prompt bar only appears when the visitor's address says they are
 * somewhere else, which leaves out everyone it matters most for: a Saudi buyer
 * browsing from Dubai, a distributor checking their own section, anyone behind
 * a VPN. They need a control, not a guess.
 *
 * Switching keeps the page. From /contacts you land on /sa/contacts, not on a
 * home page that makes you find your way back.
 */
export function MarketSwitcher({ className }: { className?: string }) {
  const current = useCountryCode();

  function go(code: string) {
    if (!code || code === current) return;
    // Remembered for a year, so the prompt bar stops second-guessing a choice
    // the visitor has already made.
    saveMarketPreference(code);
    const here = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    // A full load, not a client navigation. The market lives in the URL and
    // next.config rewrites /sa/* to /ae/*, so a soft push leaves the page
    // showing the market it was rendered for while the address says another.
    window.location.assign(switchCountryPath(here, code));
  }

  return (
    <label className={[styles.wrap, className].filter(Boolean).join(" ")}>
      <span className={styles.label}>Market</span>
      <select
        className={styles.select}
        value={current}
        onChange={(event) => go(event.target.value)}
      >
        {DISTRIBUTOR_MARKETS.map((market) => (
          <option key={market.code} value={market.code}>
            {market.name}
          </option>
        ))}
      </select>
    </label>
  );
}

/** The country the switcher starts on, for anything that needs it in tests. */
export const marketFromPath = countryCodeFromPath;
