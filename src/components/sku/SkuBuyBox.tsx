"use client";

import { useState } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import { useCountryCode } from "@/components/site/useCountryCode";
import { useCart } from "@/components/cart/useCart";
import { getFirstTouchAttribution } from "@/components/forms/first-touch";
import { addCartItem } from "@/lib/cart-store";
import { SITE_FACTS } from "@/content/site-facts";
import styles from "./SkuPage.module.css";

type Props = {
  line: string;
  flavour: string;
  name: string;
  pack: string;
  sku: string | null;
  price: string | null;
  path: string;
};

type DataLayerWindow = Window & { dataLayer?: Record<string, unknown>[] };

function track(event: string, data: Record<string, unknown>) {
  const target = window as DataLayerWindow;
  target.dataLayer = target.dataLayer ?? [];
  target.dataLayer.push({ event, ...data });
}

// WhatsApp message carries the product, the page and the ad source so sales sees where the lead came from.
function whatsAppText({ name, pack, sku, path }: Props) {
  let source = "";
  try {
    const touch = getFirstTouchAttribution();
    const parts = [touch.utm_source, touch.utm_medium, touch.utm_campaign].filter(Boolean);
    if (parts.length) source = ` (source: ${parts.join(" / ")})`;
  } catch {
    source = "";
  }
  const code = sku ? `, SKU ${sku}` : "";
  return `Hi, I'm interested in ${name}, ${pack}${code}. Page: https://thebasebev.com/ae${path}${source}`;
}

export function SkuBuyBox(props: Props) {
  const country = useCountryCode();
  const cart = useCart();
  const [added, setAdded] = useState(false);
  const inShop = country === "AE" && props.price !== null;
  const ask = (intent: "price" | "question") => {
    const href = `${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent(whatsAppText(props))}`;
    track("whatsapp_click", { intent, item_id: props.sku ?? `${props.line}/${props.flavour}`, page_path: props.path });
    window.open(href, "_blank", "noopener,noreferrer");
  };

  return (
    <div className={styles.buy}>
      {props.price ? (
        <p className={styles.price}>
          <strong>{props.price}</strong> <span>excl. VAT, {props.pack}</span>
        </p>
      ) : (
        <p className={styles.price}>
          <strong>Wholesale price on request</strong> <span>{props.pack}</span>
        </p>
      )}
      <div className={styles.actions}>
        {inShop ? (
          <button
            type="button"
            className={styles.primary}
            disabled={!cart.ready}
            onClick={() => {
              const ok = addCartItem(props.line, props.flavour, 1);
              setAdded(ok);
              if (ok) track("add_to_cart", { item_id: props.sku, item_name: props.name, currency: "AED" });
            }}
          >
            {added ? "Added to cart" : "Add to cart"}
          </button>
        ) : (
          <button type="button" className={styles.primary} onClick={() => ask("price")}>
            Get price
          </button>
        )}
        <button type="button" className={styles.secondary} onClick={() => ask("question")}>
          Ask on WhatsApp
        </button>
      </div>
      {added && (
        <p className={styles.added} role="status">
          <SiteLink href="/checkout?country=AE">Go to checkout</SiteLink>
        </p>
      )}
      <ul className={styles.terms}>
        <li>{SITE_FACTS.minimumOrder}</li>
        <li>{SITE_FACTS.leadTime}</li>
        <li>UAE delivery AED 30, free from AED 500</li>
        <li>Free samples for cafés</li>
      </ul>
    </div>
  );
}
