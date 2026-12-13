"use client";

import { useState } from "react";
import { addCartItem } from "@/lib/cart-store";
import styles from "./HomeRelaunch.module.css";

export function HomeAddToCart({ line, flavour, name, sku }: { line: string; flavour: string; name: string; sku: string }) {
  const [added, setAdded] = useState(false);
  return (
    <button
      type="button"
      className={styles.addButton}
      onClick={() => {
        if (!addCartItem(line, flavour, 1)) return;
        setAdded(true);
        const layer = ((window as { dataLayer?: unknown[] }).dataLayer ??= []);
        layer.push({ event: "add_to_cart", currency: "AED", items: [{ item_id: sku, item_name: name, quantity: 1 }], source: "home_bestsellers" });
        window.setTimeout(() => setAdded(false), 1800);
      }}
    >
      {added ? "Added" : "Add to cart"}
    </button>
  );
}
