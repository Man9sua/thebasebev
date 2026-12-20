"use client";

import { useSyncExternalStore } from "react";

function subscribe(change: () => void) {
  // Fires once, after hydration has finished.
  const id = setTimeout(change, 0);
  return () => clearTimeout(id);
}

/**
 * False while the server HTML is being hydrated, true afterwards.
 *
 * Market-dependent markup needs this. The pages are prerendered for the UAE
 * and the country only exists in the URL, so a component that reads it during
 * hydration renders something the server never produced. React patches most of
 * that, but on a list it can leave the server's first row behind: the Saudi
 * contact page showed the Dubai desk and the Riyadh one at once.
 *
 * Rendering the server's version first and swapping on the next tick keeps
 * hydration honest, at the cost of one extra frame.
 */
export function useMounted(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
