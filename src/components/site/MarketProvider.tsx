"use client";

import { createContext, useContext, type ReactNode } from "react";
import { DEFAULT_COUNTRY_CODE } from "@/lib/country-paths";

const MarketContext = createContext<string | null>(null);

/**
 * The market a page was rendered for.
 *
 * A market with its own pages is built as its own site, so the server knows
 * which one it is building and can put that market's contacts into the HTML.
 * Client components cannot read the URL while rendering on the server, so the
 * route hands them the answer instead.
 *
 * Markets without their own pages are rewritten onto the UAE document; there
 * the value is the UAE and the hook below falls back to the address bar, which
 * is still how the footer and the WhatsApp button follow the visitor.
 */
export function MarketProvider({
  value,
  children,
}: {
  /**
   * The market this document was built for, or null when the document is the
   * UAE one and is also served under other markets' URLs. Null is what lets
   * those keep reading the address bar.
   */
  value: string | null;
  children: ReactNode;
}) {
  return <MarketContext.Provider value={value}>{children}</MarketContext.Provider>;
}

export function useMarketFromRoute(): string | null {
  return useContext(MarketContext);
}

export { DEFAULT_COUNTRY_CODE };
