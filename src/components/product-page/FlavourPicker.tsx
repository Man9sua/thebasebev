"use client";

import { LINE_KEYWORDS } from "@/data/line-keywords";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import { useCountryCode } from "@/components/site/useCountryCode";
import { SITE_FACTS } from "@/content/site-facts";
import { AmountTotal, PackAmounts, palletMessage } from "@/components/product/PackAmounts";
import { QuantityInput } from "@/components/shop/QuantityInput";
import { isPallet } from "@/lib/carton";
import { SHOP_MAX_QUANTITY } from "@/lib/shop-limits";
import { PACK_AMOUNT_TEXT } from "@/i18n/client-text";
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

// The words around the choice. The English page uses the defaults, a translated page passes its own.
export type PickerText = Record<"arrives" | "stock" | "elsewhere" | "abroad" | "onRequest" | "askPrice" | "sample" | "flavour" | "per" | "details" | "packs" | "less" | "more" | "add" | "buy" | "distributor" | "vat", string> & { amounts?: typeof PACK_AMOUNT_TEXT };

type Props = { text?: PickerText; locale?: string; line: string; lineName: string; options: readonly FlavourOption[]; pack: string; portion: string; act: string; dark: string; hero: string };

const never = () => () => {};
// The page is built ahead of time, so the date is worked out in the browser.
const arrival = () => `Arrives ${deliveryEstimate().label}`;
const localArrival = (text: PickerText, locale: string) => text.arrives.replace("{date}",
  new Intl.DateTimeFormat(locale, { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }).format(deliveryEstimate().date));
const english = (portion: string): PickerText => ({
  arrives: "", stock: SITE_FACTS.stockDelivery, elsewhere: "UAE price. Other countries order through a distributor",
  abroad: "Sold by our distributor in your country", onRequest: "Price on request", askPrice: "Get price on WhatsApp", sample: "Get a free sample",
  flavour: "Flavour", per: `{price} per ${portion}, ex VAT`, details: "Details", packs: "Number of packs", less: "One pack less", more: "One pack more",
  add: "Add to cart", buy: "Buy now", distributor: "Find your distributor",
  vat: `Pack prices include VAT. ${SITE_FACTS.delivery.uae.split(". ")[0].replace(/\.$/, "")}.`,
});

// Choose, see the price, buy: one block, no page change between flavours.
export function FlavourPicker({ line, lineName, options, pack, portion, act, dark, hero, text, locale = "en" }: Props) {
  const words = text ?? english(portion);
  const powder = text ? undefined : LINE_KEYWORDS[line];
  const amountText = text?.amounts ?? PACK_AMOUNT_TEXT;
  const group = useId();
  const router = useRouter();
  const useCountry = useCountryCode();
  const buying = useCountry === "AE" && options.some((item) => item.price);
  const delivery = useSyncExternalStore(never, () => (text ? localArrival(text, locale) : arrival()), () => words.stock);
  const [chosen, setChosen] = useState(options[0].flavour);
  const [quantity, setQuantity] = useState(1);
  const [bar, setBar] = useState(false);
  const pallet = isPallet(line, quantity);
  const buttons = useRef<HTMLDivElement>(null);
  const option = options.find((item) => item.flavour === chosen) ?? options[0];
  // No price in the shop: the flavour is not bought here, the buyer asks for the price.
  const ask = !option.price && useCountry === "AE";
  const askHref = `${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent(`Hello The Base, what is the price of ${option.name}?\nhttps://thebasebev.com/ae${option.href.replace(/^\/ae/, "")}?utm_source=whatsapp&utm_medium=line_picker`)}`;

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
            alt={powder ? `${title}, ${powder} ${pack}, The Base` : `${title}, ${pack}`} className={option.image.pouch ? styles.pouch : undefined} loading="lazy" decoding="async" />
        )}
        <dl className={styles.numbers}>
          {option.numbers.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
      </div>

      <div className={styles.choose}>
        <h3>{title}</h3>
        {option.note && <p className={styles.note}>{option.note}</p>}
        <p className={styles.delivery}>{buying ? delivery : ask ? words.onRequest : option.price ? words.elsewhere : words.abroad}</p>

        <fieldset className={styles.options}>
          <legend className="tbb-visually-hidden">{words.flavour}</legend>
          {options.map((item) => (
            <div key={item.flavour} className={styles.option} data-chosen={item.flavour === chosen || undefined}>
              <label>
                <input type="radio" name={group} value={item.flavour} checked={item.flavour === chosen} onChange={() => setChosen(item.flavour)} />
                <span className={styles.label}>{item.label}</span>
                <span className={styles.price}>{item.price}</span>
              </label>
              {/* One row of its own: the price per cup with its VAT note is longer than the flavour name above it. */}
              <span className={styles.foot}>
                <span className={styles.cup}>{item.perCup ? words.per.replace("{price}", item.perCup) : pack}</span>
                <SiteLink href={item.href} className={styles.details} aria-label={`${words.details}: ${item.name}`}>{words.details}</SiteLink>
              </span>
            </div>
          ))}
        </fieldset>

        {buying && <div className={styles.amounts}><PackAmounts line={line} quantity={quantity} onChange={setQuantity} text={amountText} /></div>}
        <div ref={buttons} className={styles.buy}>
          {buying ? (
            <>
              <div className={styles.quantity} role="group" aria-label={words.packs}>
                <button type="button" aria-label={words.less} disabled={quantity === 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))}>−</button>
                <QuantityInput label={words.packs} min={1} value={quantity} onChange={setQuantity} />
                <button type="button" aria-label={words.more} onClick={() => setQuantity((value) => Math.min(SHOP_MAX_QUANTITY, value + 1))}>+</button>
              </div>
              {pallet ? (
                <a className={`${act} ${dark} ${styles.main} ${styles.wide}`} target="_blank" rel="noopener noreferrer" data-track="whatsapp"
                  href={`${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent(palletMessage(option.name, quantity, option.href.startsWith("/ae") ? option.href : `/ae${option.href}`))}`}>{amountText.ask}</a>
              ) : <>
              <button type="button" data-cart-add className={`${act} ${dark} ${styles.main}`} onClick={() => add("line_picker")}>{words.add}</button>
              <button type="button" className={`${act} ${styles.now}`} data-fab-avoid
                onClick={() => { if (readyToBuy({ line, flavour: option.flavour, name: option.name }, quantity)) router.push(CHECKOUT_HREF); }}>{words.buy}</button>
              </>}
            </>
          ) : ask ? (
            <>
              <a href={askHref} className={`${act} ${dark} ${styles.main}`} target="_blank" rel="noopener noreferrer" data-track="whatsapp" data-location="line_picker">{words.askPrice}</a>
              <SiteLink href="/request-samples" className={`${act} ${styles.now}`}>{words.sample}</SiteLink>
            </>
          ) : <SiteLink href="/find-your-distributor" className={`${act} ${dark} ${styles.main}`}>{words.distributor}</SiteLink>}
        </div>
        {buying && <div className={styles.amounts}><AmountTotal line={line} flavour={option.flavour} quantity={quantity} text={amountText} /></div>}
        {option.price && <p className={styles.vat}>{words.vat}</p>}
      </div>

      {buying && !pallet && (
        <div className={styles.bar} data-visible={bar || undefined} inert={!bar} data-fab-avoid>
          <p><strong>{title}</strong><span>{option.price}{quantity > 1 && ` × ${quantity}`}</span></p>
          <button type="button" data-cart-add className={`${act} ${dark}`} onClick={() => add("line_bar")}>{words.add}</button>
        </div>
      )}
    </div>
  );
}
