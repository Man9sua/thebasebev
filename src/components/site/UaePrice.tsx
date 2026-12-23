"use client";

import type { ReactNode } from "react";
import { useCountryCode } from "@/components/site/useCountryCode";
import { hasLocalDistributor } from "@/lib/market-contacts";

/** True where a price in dirhams means something: everywhere but the countries a distributor sells in. */
export function useUaePrices() {
  return !hasLocalDistributor(useCountryCode());
}

/** A UAE price, or a button that buys at it. In Saudi Arabia the distributor names the price, so neither is printed. */
export function UaePrice({ children, otherwise = null }: { children: ReactNode; otherwise?: ReactNode }) {
  return useUaePrices() ? children : otherwise;
}
