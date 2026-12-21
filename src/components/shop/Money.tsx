"use client";

import { useDisplayCurrency } from "@/components/shop/useDisplayCurrency";
import { formatDisplayMoney } from "@/lib/display-currency";

/**
 * A price on a browsing page, for use inside server components. It renders
 * dirhams on the server and re-reads the visitor's choice after hydration.
 */
export function Money({ minor, className }: { minor: number; className?: string }) {
  return (
    <span className={className} data-money-aed={minor}>
      {formatDisplayMoney(minor, useDisplayCurrency())}
    </span>
  );
}
