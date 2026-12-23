"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { useCart } from "@/components/cart/useCart";
import { SiteLink } from "@/components/site/SiteLink";
import { useCountryCode } from "@/components/site/useCountryCode";
import { SITE_FACTS } from "@/content/site-facts";
import { AmountTotal, PackAmounts, palletMessage } from "@/components/product/PackAmounts";
import { QuantityInput } from "@/components/shop/QuantityInput";
import { isPallet } from "@/lib/carton";
import { SHOP_MAX_QUANTITY } from "@/lib/shop-limits";
import { CHECKOUT_HREF, readyToBuy } from "@/lib/buy-now";
import { CART_ADDED_EVENT } from "@/lib/cart-events";
import { addCartItem } from "@/lib/cart-store";
import { deliveryEstimate } from "@/lib/checkout-form";
import { trackAddToCart } from "@/lib/tracking";
import styles from "./FlavourPicker.module.css";

export type FlavourOption = {
  flavour: string;
  label: string;
  name: string;
  note?: string;
  href: string;
  image: { src: string; srcSet?: string; pouch: boolean } | null;
  price: string;
  perCup: string | null;
  numbers: readonly (readonly [value: string, label: string])[];
};

type Props = { line: string; lineName: string; options: readonly FlavourOption[]; pack: string; portion: string; act: string; dark: string; hero: string };

const never = () => () => {};
// The page is built ahead of time, so the date is worked out in the browser.
const arrival = () => `Arrives ${deliveryEstimate().label}`;

// Choose, see the price, buy: one block, no page change between flavours.
export function FlavourPicker({ line, lineName, options, pack, portion, act, dark, hero }: Props) {
  const group = useId();
  const router = useRouter();
  const cart = useCart();
  const buying = useCountryCode() === "AE";
  const delivery = useSyncExternalStore(never, arrival, () => SITE_FACTS.stockDelivery);
  const [chosen, setChosen] = useState(options[0].flavour);
  const [quantity, setQuantity] = useState(1);
  const [bar, setBar] = useState(false);
  const pallet = isPallet(line, quantity);
  const buttons = useRef<HTMLDivElement>(null);
  const option = options.find((item) => item.flavour === chosen) ?? options[0];

  // The bar keeps the chosen flavour in reach, and steps aside for the hero and the real buttons.
  useEffect(() => {
    const top = document.getElementById(hero);
    const own = buttons.current;
    if (!top || !own) return;
    const seen = new Map<Element, boolean>([[top, true], [own, false]]);
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) seen.set(entry.target, entry.isIntersecting);
      setBar(![...seen.values()].some(Boolean));
    });
    observer.observe(top);
    observer.observe(own);
    return () => observer.disconnect();
  }, [hero]);

  function add(source: string) {
    if (!addCartItem(line, option.flavour, quantity)) return;
    trackAddToCart({ line, flavour: option.flavour, name: option.name, quantity, source });
    window.dispatchEvent(new CustomEvent(CART_ADDED_EVENT, { detail: { slug: line, flavor: option.flavour, name: option.name } }));
  }
  const title = option.label.toLowerCase().includes(lineName.toLowerCase()) ? option.label : `${lineName} ${option.label}`;

  return (
    <div className={styles.picker}>
      <div className={styles.show}>
        {option.image && (
          // eslint-disable-next-line @next/next/no-img-element -- pre-sized pack front
          <img key={option.image.src} src={option.image.src} srcSet={option.image.srcSet} sizes="(max-width: 767px) 80vw, 44vw" width={1200} height={1200}
            alt={`${title}, ${pack}`} className={option.image.pouch ? styles.pouch : undefined} loading="lazy" decoding="async" />
        )}
        <dl className={styles.numbers}>
          {option.numbers.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
      </div>

      <div className={styles.choose}>
        <h3>{title}</h3>
        {option.note && <p className={styles.note}>{option.note}</p>}
        <p className={styles.delivery}>{buying ? delivery : "UAE price. Other countries order through a distributor"}</p>

        <fieldset className={styles.options}>
          <legend className="tbb-visually-hidden">Flavour</legend>
          {options.map((item) => (
            <div key={item.flavour} className={styles.option} data-chosen={item.flavour === chosen || undefined}>
              <label>
                <input type="radio" name={group} value={item.flavour} checked={item.flavour === chosen} onChange={() => setChosen(item.flavour)} />
                <span className={styles.label}>{item.label}</span>
                <span className={styles.price}>{item.price}</span>
              </label>
              <span className={styles.cup}>{item.perCup ? `${item.perCup} per ${portion}` : pack}</span>
              <SiteLink href={item.href} className={styles.details} aria-label={`Details: ${item.name}`}>Details</SiteLink>
            </div>
          ))}
        </fieldset>

        {buying && <div className={styles.amounts}><PackAmounts line={line} quantity={quantity} onChange={setQuantity} /></div>}
        <div ref={buttons} className={styles.buy}>
          {buying ? (
            <>
              <div className={styles.quantity} role="group" aria-label="Number of packs">
                <button type="button" aria-label="One pack less" disabled={quantity === 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))}>−</button>
                <QuantityInput label="Number of packs" min={1} value={quantity} onChange={setQuantity} />
                <button type="button" aria-label="One pack more" onClick={() => setQuantity((value) => Math.min(SHOP_MAX_QUANTITY, value + 1))}>+</button>
              </div>
              {pallet ? (
                <a className={`${act} ${dark} ${styles.main} ${styles.wide}`} target="_blank" rel="noopener noreferrer" data-track="whatsapp"
                  href={`${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent(palletMessage(option.name, quantity, option.href.startsWith("/ae") ? option.href : `/ae${option.href}`))}`}>Get a pallet price</a>
              ) : <>
              <button type="button" data-cart-add className={`${act} ${dark} ${styles.main}`} disabled={!cart.ready} onClick={() => add("line_picker")}>Add to cart</button>
              <button type="button" className={`${act} ${styles.now}`} disabled={!cart.ready} data-fab-avoid
                onClick={() => { if (readyToBuy({ line, flavour: option.flavour, name: option.name }, quantity, cart.items)) router.push(CHECKOUT_HREF); }}>Buy now</button>
              </>}
            </>
          ) : <SiteLink href="/find-your-distributor" className={`${act} ${dark} ${styles.main}`}>Find your distributor</SiteLink>}
        </div>
        {buying && <div className={styles.amounts}><AmountTotal line={line} flavour={option.flavour} quantity={quantity} /></div>}
        <p className={styles.vat}>Prices include VAT. {SITE_FACTS.delivery.uae.split(". ")[0].replace(/\.$/, "")}.</p>
      </div>

      {buying && !pallet && (
        <div className={styles.bar} data-visible={bar || undefined} inert={!bar} data-fab-avoid>
          <p><strong>{title}</strong><span>{option.price}{quantity > 1 && ` × ${quantity}`}</span></p>
          <button type="button" data-cart-add className={`${act} ${dark}`} disabled={!cart.ready} onClick={() => add("line_bar")}>Add to cart</button>
        </div>
      )}
    </div>
  );
}
