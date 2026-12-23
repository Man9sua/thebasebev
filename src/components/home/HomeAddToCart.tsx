"use client";

import { useEffect, useRef, useState } from "react";
import { addCartItem } from "@/lib/cart-store";
import { Plus } from "@/components/site/Icons";
import { CART_ADDED_EVENT } from "@/lib/cart-events";
import { trackAddToCart } from "@/lib/tracking";

export function HomeAddToCart({ line, flavour, name, source = "home_bestsellers", className = "ds-btn-secondary ds-btn-sm", label }: { line: string; flavour: string; name: string; sku?: string; source?: string; className?: string; label?: string }) {
  const [added, setAdded] = useState(false);
  // One timer per button: a second click restarts it instead of letting the
  // first one cut "Added" short, and leaving the page cancels it.
  const resetAt = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(resetAt.current), []);
  return (
    <button
      type="button"
      data-cart-add
      className={className}
      // A screen reader reads eight of these in a row as "Add, Add, Add" with no
      // idea what is being added: the product name is only in the card around it,
      // so there is always a label, with the caller's wording when it gives one.
      aria-label={added ? `${name} added to cart` : label ? `${label}: ${name}` : `Add ${name} to cart`}
      onClick={() => {
        if (!addCartItem(line, flavour, 1)) return;
        setAdded(true);
        window.dispatchEvent(new CustomEvent(CART_ADDED_EVENT, { detail: { slug: line, flavor: flavour, name } }));
        trackAddToCart({ line, flavour, name, source });
        window.clearTimeout(resetAt.current);
        resetAt.current = window.setTimeout(() => setAdded(false), 1800);
      }}
    >
      {added ? "Added" : label ?? <><Plus /> Add</>}
    </button>
  );
}
