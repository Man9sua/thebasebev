"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { countryCodeFromPath, DEFAULT_COUNTRY_CODE } from "@/lib/country-paths";
import { useMarketFromRoute } from "@/components/site/MarketProvider";
import { useMounted } from "@/components/site/useMounted";

function subscribe(change: () => void) {
  window.addEventListener("popstate", change);
  return () => window.removeEventListener("popstate", change);
}

const browserCountry = () => countryCodeFromPath(window.location.pathname);
const serverCountry = () => DEFAULT_COUNTRY_CODE;

/**
 * The market this page belongs to.
 *
 * A market built as its own site hands the answer down from the route, and
 * that value is used on the server and in the browser alike: it is the market
 * the HTML was generated for, so a crawler and a visitor see the same page.
 *
 * Everywhere else the market exists only in the address bar, because those
 * routes are rewritten onto the UAE document, and the address is all there is
 * to read.
 */
export function useCountryCode() {
  usePathname();
  const fromRoute = useMarketFromRoute();
  const fromBrowser = useSyncExternalStore(subscribe, browserCountry, serverCountry);
  const mounted = useMounted();

  // A market built as its own site: server and browser agree from the first
  // frame, so the market's own contacts are in the HTML a crawler reads.
  if (fromRoute) return fromRoute;

  // A rewritten market: the UAE document is being served under its URL, and
  // the market exists only in the address bar. Reading it before hydration
  // finishes would render something the server never produced.
  return mounted ? fromBrowser : DEFAULT_COUNTRY_CODE;
}
