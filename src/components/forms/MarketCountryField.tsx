"use client";

import { useCountryCode } from "@/components/site/useCountryCode";
import { MARKETS } from "@/lib/site-config";

/**
 * The country, sent but not asked for.
 *
 * On the contact page the market is already chosen in the header, so asking
 * again is a field that can only disagree with it. The lead still carries
 * `country` by its full name, which is what the pipeline has always sent.
 */
export function MarketCountryField() {
  const code = useCountryCode();
  const name = MARKETS.find((market) => market.code === code)?.name;

  return <input type="hidden" name="country" value={name ?? code} />;
}
