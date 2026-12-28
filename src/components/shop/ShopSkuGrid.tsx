"use client";

import { useUaePrices } from "@/components/site/UaePrice";
import { useCountryCode } from "@/components/site/useCountryCode";
import { marketContacts } from "@/lib/market-contacts";
import type { CSSProperties } from "react";

import { useMemo, useState } from "react";
import { hasShopFilters, NO_SHOP_FILTERS, type ShopFilterChoices, type ShopFilters } from "@/lib/shop-filters";
import skuPathData from "@/data/sku-paths.json";
import { trackAddToCart } from "@/lib/tracking";
import skuFrontData from "@/data/sku-fronts.json";
import skuTraitData from "@/data/sku-traits.json";
import { SiteLink } from "@/components/site/SiteLink";
import { SHOP_PRODUCTS, type ShopProduct } from "@/data/shop";
import { addCartItem, type CartItem } from "@/lib/cart-store";
import { formatExclVat, formatInclVat, getShopPackLabel, getShopUnitAmount } from "@/lib/shop-payment";
import { ShopPackImage } from "./ShopPackImage";
import { Plus, WhatsAppIcon } from "@/components/site/Icons";
import { LINE_HERO } from "@/data/line-hero";
import { HIDDEN_LINES, NO_PHOTO_LINES } from "@/lib/line-order";
import { lineTitle } from "@/lib/line-title";
import { matchByWords, searchWords } from "@/lib/search-text";
import styles from "./ShopSkuGrid.module.css";


// Shop grid of individual SKUs (relaunch spec, point 7): one card per line and flavour.
const TYPES = [
  { id: "hot", label: "Hot", slugs: ["matcha", "raf-coffee", "chocolate", "cream-latte", "chai-latte", "tea", "vending"] },
  { id: "cold", label: "Cold", slugs: ["milkshake", "iced-tea", "frappe", "cordial"] },
  { id: "toppings", label: "Syrups & Cold Foam", slugs: ["sugar-syrup", "sugar-free", "jam", "topping", "garnish", "puree", "sauce"] },
  { id: "functional", label: "Functional", slugs: ["colour-collection", "add-ons", "electrolyte", "at-home"] },
] as const;

const skuPaths = skuPathData as Record<string, string>;
const skuFronts = skuFrontData as Record<string, string>;
const skuTraits = skuTraitData as Record<string, readonly string[]>;

const NEEDS = [
  { id: "no-added-sugar", label: "No added sugar" },
  { id: "no-milk", label: "No milk in ingredients" },
] as const;

type Sku = { key: string; product: ShopProduct; flavor: string; name: string; pack: string; amount: number | null; href: string | null; front: string | null; traits: readonly string[]; words: readonly string[] };

const LISTED = SHOP_PRODUCTS.filter((product) => !HIDDEN_LINES.has(product.slug));

const SKUS: readonly Sku[] = LISTED.flatMap((product) => {
  const flavors = product.flavors.length ? product.flavors : [""];
  return flavors.map((flavor) => {
    const name = lineTitle(product.name, flavor);
    return {
      key: `${product.slug}::${flavor}`,
      product,
      flavor,
      name,
      pack: getShopPackLabel(product.slug, flavor) ?? product.format,
      amount: getShopUnitAmount(product.slug, undefined, flavor),
      href: skuPaths[`${product.slug}|${flavor}`] ?? null,
      front: skuFronts[`${product.slug}|${flavor}`] ?? null,
      traits: skuTraits[`${product.slug}|${flavor}`] ?? [],
      words: searchWords(`${name} ${product.slug}`),
    };
  });
});

const PACKS = [...new Set(SKUS.map((sku) => sku.pack))].sort();

/** Every value a filter can take, for reading filters out of an address. */
export const SHOP_FILTER_CHOICES: ShopFilterChoices = {
  lines: LISTED.map((product) => product.slug),
  types: TYPES.map((entry) => entry.id),
  packs: PACKS,
  needs: NEEDS.map((entry) => entry.id),
};

// Line card photo: the product pack; lines without one fall back to the drink photo.
// Lines whose own pouch photo is in public/images/pack-<slug>.webp.
const LINE_PACKS = new Set(["sugar-syrup", "vending"]);

function LineImage({ product, index, flavor }: { product: ShopProduct; index: number; flavor?: string }) {
  if (flavor && product.slug !== "colour-collection") return <ShopPackImage product={product} flavor={flavor} sizes="(max-width: 719px) 90vw, 400px" eager={index < 4} />;
  // A line with a pack shot but no front flavour shows the pack like its neighbours, not a glass.
  if (LINE_PACKS.has(product.slug)) {
    // eslint-disable-next-line @next/next/no-img-element -- pre-sized pack shot
    return <img src={`/images/pack-${product.slug}.webp`} alt={`${product.name} pack`} width={720} height={960} loading={index < 4 ? "eager" : "lazy"} decoding="async" className={styles.lineGlass} />;
  }
  const hero = LINE_HERO[product.slug]?.photo;
  // eslint-disable-next-line @next/next/no-img-element -- pre-sized drink cutouts
  if (hero) return <img src={hero} alt={`${product.name} drink`} width={420} height={560} loading={index < 4 ? "eager" : "lazy"} decoding="async" className={styles.lineGlass} />;
  // eslint-disable-next-line @next/next/no-img-element -- 128 px drink thumbnail
  if (!NO_PHOTO_LINES.has(product.slug)) return <img src={`/images/line-${product.slug}.webp`} alt={`${product.name} drink`} width={128} height={128} loading={index < 4 ? "eager" : "lazy"} decoding="async" className={styles.thumb} />;
  return <ShopPackImage product={product} flavor={flavor} sizes="(max-width: 719px) 46vw, 240px" eager={index < 4} />;
}

function whatsappHref(name: string, whatsapp: string) {
  const text = `Hello The Base, please send the wholesale price for ${name}.\nhttps://thebasebev.com/ae/shop?utm_source=whatsapp&utm_medium=shop_get_price`;
  return `${whatsapp}?text=${encodeURIComponent(text)}`;
}

export function ShopSkuGrid({ filters, onFilters, purchasable, items }: { filters: ShopFilters; onFilters: (change: Partial<ShopFilters>) => void; purchasable: boolean; items: readonly CartItem[] }) {
  const uaePrices = useUaePrices();
  const contacts = marketContacts(useCountryCode());
  // Lines grouped by default; every flavour as its own card with "All flavours", a line, a pack size or a search.
  const { line, type, pack, need, allFlavours } = filters;
  const setLine = (value: string) => onFilters({ line: value });
  const setType = (value: string) => onFilters({ type: value });
  const setPack = (value: string) => onFilters({ pack: value });
  const setNeed = (value: string) => onFilters({ need: value });
  const [added, setAdded] = useState<string | null>(null);

  const search = filters.search.trim().toLowerCase();
  const visible = useMemo(() => {
    const typeSlugs = TYPES.find((entry) => entry.id === type)?.slugs as readonly string[] | undefined;
    return matchByWords(SKUS, search, (sku) => sku.words).filter((sku) => (line === "all" || sku.product.slug === line)
      && (!typeSlugs || typeSlugs.includes(sku.product.slug))
      && (need === "all" || sku.traits.includes(need))
      && (pack === "all" || sku.pack === pack));
  }, [search, line, type, pack, need]);

  const grouped = !allFlavours && line === "all" && pack === "all" && need === "all" && !search;
  const lines = useMemo(() => {
    const typeSlugs = TYPES.find((entry) => entry.id === type)?.slugs as readonly string[] | undefined;
    return LISTED.filter((product) => !typeSlugs || typeSlugs.includes(product.slug)).map((product) => {
      const skus = SKUS.filter((sku) => sku.product.slug === product.slug);
      const prices = skus.map((sku) => sku.amount).filter((amount): amount is number => amount !== null);
      return { product, skus, from: prices.length ? Math.min(...prices) : null };
    });
  }, [type]);

  const inCart = (sku: Sku) => items.find((item) => item.slug === sku.product.slug && item.flavor === sku.flavor)?.quantity ?? 0;

  return (
    <section aria-label="Shop products">
      <div className={styles.filters}>
        <div className={`${styles.types} ds-chip-row`} role="group" aria-label="Drink type">
          <button type="button" aria-pressed={type === "all"} onClick={() => setType("all")}>All</button>
          {TYPES.map((entry) => <button key={entry.id} type="button" aria-pressed={type === entry.id} onClick={() => setType(entry.id)}>{entry.label}</button>)}
        </div>
        <div className={`${styles.types} ds-chip-row`} role="group" aria-label="Line">
          <button type="button" aria-pressed={line === "all" && !allFlavours} onClick={() => onFilters({ line: "all", allFlavours: false })}>All lines</button>
          <button type="button" aria-pressed={line === "all" && allFlavours} onClick={() => onFilters({ line: "all", allFlavours: true })}>All flavours</button>
          {LISTED.map((product) => <button key={product.slug} type="button" aria-pressed={line === product.slug} onClick={() => setLine(product.slug)}>{product.name}</button>)}
        </div>
      </div>

      <div className={styles.bar}>
        {/* "218 flavours in stock online" contradicted every one of the 129 SKU
            pages that say price on request. The count now says what is buyable. */}
        <p className={styles.count} role="status">{grouped ? `${lines.length} lines, ${lines.reduce((sum, entry) => sum + entry.skus.length, 0)} flavours, ${uaePrices ? `${lines.reduce((sum, entry) => sum + entry.skus.filter((sku) => sku.amount !== null).length, 0)} priced online` : "prices from our distributor"}` : `${visible.length} ${visible.length === 1 ? "product" : "products"}`}</p>
        <div className={styles.selects}>
        <label className={styles.packSelect}>
          <span>Show</span>
          <select name="shopskugrid-select" value={need} onChange={(event) => setNeed(event.target.value)}>
            <option value="all">Everything</option>
            {NEEDS.map((entry) => <option key={entry.id} value={entry.id}>{entry.label}</option>)}
          </select>
        </label>
        <label className={styles.packSelect}>
          <span>Pack size</span>
          <select name="shopskugrid-select" value={pack} onChange={(event) => setPack(event.target.value)}>
            <option value="all">All packs</option>
            {PACKS.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        </div>
      </div>
      {need === "no-milk" && <p className={styles.needNote}>These products can have traces of milk. Check the specification if a guest has an allergy.</p>}

      {grouped ? (
        <ul className={styles.lineGrid}>
          {lines.map(({ product, skus, from }, index) => (
            <li key={product.slug} className={styles.lineCard} style={{ "--tint": `var(--line-${product.slug}-tint, var(--ds-cream))` } as CSSProperties}>
              <SiteLink href={product.route} className={styles.lineImage} tabIndex={-1} aria-hidden="true"><LineImage product={product} index={index} flavor={skus.find((sku) => sku.front)?.flavor} /></SiteLink>
              <div className={styles.lineCopy}>
                <SiteLink href={product.route} className={styles.lineName}>{product.name}</SiteLink>
                <span className={styles.pack}>{skus.length} {skus.length === 1 ? "flavour" : "flavours"}{!uaePrices ? ", price from our distributor" : from !== null ? `, from ${formatInclVat(from)}` : ", wholesale price on request"}</span>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {grouped ? null : visible.length === 0 ? (
        <p className={styles.empty}>
          Nothing matches.{" "}
          {hasShopFilters(filters) && <><button type="button" className={styles.reset} data-shop-reset onClick={() => onFilters(NO_SHOP_FILTERS)}>Show all products</button> or </>}
          <SiteLink href="/contacts">{hasShopFilters(filters) ? "ask our team" : "Ask our team"}</SiteLink>.
        </p>
      ) : (
        <ul className={styles.grid}>
          {visible.map((sku, index) => {
            const count = inCart(sku);
            const priced = uaePrices && sku.amount !== null;
            return (
              <li key={sku.key} className={styles.card} style={{ "--tint": `var(--line-${sku.product.slug}-tint, var(--ds-cream))` } as CSSProperties}>
                <SiteLink href={sku.href ?? sku.product.route} className={styles.image} tabIndex={-1} aria-hidden="true">
                  {sku.front
                    // eslint-disable-next-line @next/next/no-img-element -- 400 px pack front, pre-sized
                    ? <img src={sku.front} srcSet={`${sku.front} 400w, ${sku.front.replace("-400", "")} 1200w`} sizes="(max-width: 719px) 46vw, 300px" alt={`${sku.name}, ${sku.pack}, The Base`} width={400} height={400} loading={index < 8 ? "eager" : "lazy"} decoding="async" className={styles.packPhoto} />
                    : sku.product.slug !== "garnish" && !NO_PHOTO_LINES.has(sku.product.slug)
                    // eslint-disable-next-line @next/next/no-img-element -- 128 px drink thumbnail as the placeholder until SKU photos exist
                    ? <img src={`/images/line-${sku.product.slug}.webp`} alt={`${sku.product.name} drink`} width={128} height={128} loading={index < 8 ? "eager" : "lazy"} decoding="async" className={styles.thumb} />
                    : <ShopPackImage product={sku.product} flavor={sku.flavor} sizes="(max-width: 719px) 46vw, 240px" eager={index < 4} />}
                </SiteLink>
                <SiteLink href={sku.href ?? sku.product.route} className={styles.name}>{sku.name}</SiteLink>
                <span className={styles.pack}>{sku.pack}</span>
                {priced ? (
                  <>
                    <span className={styles.price}>{formatInclVat(sku.amount as number)}</span>
                    <span className={styles.excl}>{formatExclVat(sku.amount as number)}</span>
                    {purchasable && (
                      <button
                        type="button"
                        data-cart-add
                        className="ds-btn-secondary ds-btn-sm"
                        aria-label={count > 0 ? `${sku.name}, ${count} in cart, add another` : `Add ${sku.name} to cart`}
                        onClick={() => {
                          if (!addCartItem(sku.product.slug, sku.flavor, 1)) return;
                          setAdded(sku.key);
                          trackAddToCart({ line: sku.product.slug, flavour: sku.flavor, name: sku.name, unitAmount: sku.amount, source: "shop_grid" });
                        }}
                      >
                        <Plus /> {added === sku.key || count > 0 ? `Add (${count || 1} in cart)` : "Add"}
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    <span className={styles.wholesale}>{uaePrices ? "Wholesale only" : "Price from our distributor"}</span>
                    <a href={whatsappHref(sku.name, contacts.whatsapp.href)} className="ds-btn-secondary ds-btn-sm" target="_blank" rel="noopener noreferrer" aria-label={`Ask the price of ${sku.name} on WhatsApp`} data-location="shop_get_price" data-sku={sku.key} data-fab-avoid><WhatsAppIcon size={18} /> Get price</a>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
