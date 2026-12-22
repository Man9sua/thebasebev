"use client";

import { useEffect, useRef, useState } from "react";
import { addCartItem } from "@/lib/cart-store";
import { Plus } from "@/components/site/Icons";
import { CART_ADDED_EVENT } from "@/lib/cart-events";

export function HomeAddToCart({ line, flavour, name, sku, source = "home_bestsellers" }: { line: string; flavour: string; name: string; sku: string; source?: string }) {
  const [added, setAdded] = useState(false);
  // One timer per button: a second click restarts it instead of letting the
  // first one cut "Added" short, and leaving the page cancels it.
  const resetAt = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(resetAt.current), []);
  return (
    <button
      type="button"
      data-cart-add
      className="ds-btn-secondary ds-btn-sm"
      onClick={() => {
        if (!addCartItem(line, flavour, 1)) return;
        setAdded(true);
        window.dispatchEvent(new CustomEvent(CART_ADDED_EVENT, { detail: { slug: line, flavor: flavour, name } }));
        const layer = ((window as { dataLayer?: unknown[] }).dataLayer ??= []);
        layer.push({ event: "add_to_cart", currency: "AED", items: [{ item_id: sku, item_name: name, quantity: 1 }], source });
        window.clearTimeout(resetAt.current);
        resetAt.current = window.setTimeout(() => setAdded(false), 1800);
      }}
    >
      {added ? "Added" : <><Plus /> Add</>}
    </button>
  );
}
