"use client";

import { useSyncExternalStore } from "react";
import { readDisplayCurrency, type DisplayCurrency } from "@/lib/display-currency";

export const CURRENCY_EVENT = "thebase:currency";

function subscribe(change: () => void) {
  window.addEventListener(CURRENCY_EVENT, change);
  return () => window.removeEventListener(CURRENCY_EVENT, change);
}

const chosen = () => readDisplayCurrency();
// The server, and the first client render, always say dirhams: the pages are
// cached, so one visitor's choice must not be baked into the copy the next
// visitor is served.
const onServer = (): DisplayCurrency => "AED";

/** The currency the visitor is browsing in. */
export function useDisplayCurrency(): DisplayCurrency {
  return useSyncExternalStore(subscribe, chosen, onServer);
}
