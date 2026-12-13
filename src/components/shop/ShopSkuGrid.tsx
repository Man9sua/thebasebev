"use client";

import { useMemo, useState } from "react";
import skuPathData from "@/data/sku-paths.json";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import { SHOP_PRODUCTS, type ShopProduct } from "@/data/shop";
import { addCartItem, type CartItem } from "@/lib/cart-store";
import { formatExclVat, formatInclVat, getShopPackLabel, getShopUnitAmount } from "@/lib/shop-payment";
import { ShopPackImage } from "./ShopPackImage";
import { Plus, WhatsAppIcon } from "@/components/site/Icons";
import styles from "./ShopSkuGrid.module.css";

// Lines with a 128 px drink thumbnail (public/images/menu-<slug>.webp).
const THUMBS = new Set(["matcha", "chocolate", "chai-latte", "raf-coffee", "cream-latte", "tea", "frappe", "milkshake", "iced-tea", "cordial", "electrolyte", "sugar-syrup", "topping", "garnish", "jam", "colour-collection", "sugar-free", "vending", "at-home"]);

// Shop grid of individual SKUs (relaunch spec, point 7): one card per line and flavour.
const TYPES = [
  { id: "hot", label: "Hot", slugs: ["matcha", "raf-coffee", "chocolate", "cream-latte", "chai-latte", "tea", "vending"] },
  { id: "cold", label: "Cold", slugs: ["milkshake", "iced-tea", "frappe", "cordial"] },
  { id: "toppings", label: "Syrups & toppings", slugs: ["sugar-syrup", "sugar-free", "jam", "topping", "garnish", "puree", "sauce"] },
  { id: "functional", label: "Functional", slugs: ["colour-collection", "add-ons", "electrolyte", "at-home"] },
] as const;

const skuPaths = skuPathData as Record<string, string>;

type Sku = { key: string; product: ShopProduct; flavor: string; name: string; pack: string; amount: number | null; href: string | null; text: string };

const SKUS: readonly Sku[] = SHOP_PRODUCTS.flatMap((product) => {
  const flavors = product.flavors.length ? product.flavors : [""];
  return flavors.map((flavor) => {
    const name = flavor ? `${product.name} ${flavor}` : product.name;
    return {
      key: `${product.slug}::${flavor}`,
      product,
      flavor,
      name,
      pack: getShopPackLabel(product.slug, flavor) ?? product.format,
      amount: getShopUnitAmount(product.slug, undefined, flavor),
      href: skuPaths[`${product.slug}|${flavor}`] ?? null,
      text: `${name} ${product.slug}`.toLowerCase(),
    };
  });
});

const PACKS = [...new Set(SKUS.map((sku) => sku.pack))].sort();

function whatsappHref(name: string) {
  const text = `Hello The Base, please send the wholesale price for ${name}.\nhttps://thebasebev.com/ae/shop?utm_source=whatsapp&utm_medium=shop_get_price`;
  return `${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent(text)}`;
}

export function ShopSkuGrid({ query, purchasable, items }: { query: string; purchasable: boolean; items: readonly CartItem[] }) {
  const [line, setLine] = useState("all");
  const [type, setType] = useState("all");
  const [pack, setPack] = useState("all");
  const [added, setAdded] = useState<string | null>(null);

  const search = query.trim().toLowerCase();
  const visible = useMemo(() => {
    const typeSlugs = TYPES.find((entry) => entry.id === type)?.slugs as readonly string[] | undefined;
    return SKUS.filter((sku) => (!search || sku.text.includes(search))
      && (line === "all" || sku.product.slug === line)
      && (!typeSlugs || typeSlugs.includes(sku.product.slug))
      && (pack === "all" || sku.pack === pack));
  }, [search, line, type, pack]);

  const inCart = (sku: Sku) => items.find((item) => item.slug === sku.product.slug && item.flavor === sku.flavor)?.quantity ?? 0;

  return (
    <section aria-label="Shop products">
      <div className={styles.filters}>
        <div className={`${styles.types} ds-chip-row`} role="group" aria-label="Drink type">
          <button type="button" aria-pressed={type === "all"} onClick={() => setType("all")}>All</button>
          {TYPES.map((entry) => <button key={entry.id} type="button" aria-pressed={type === entry.id} onClick={() => setType(entry.id)}>{entry.label}</button>)}
        </div>
        <div className={`${styles.types} ds-chip-row`} role="group" aria-label="Line">
          <button type="button" aria-pressed={line === "all"} onClick={() => setLine("all")}>All lines</button>
          {SHOP_PRODUCTS.map((product) => <button key={product.slug} type="button" aria-pressed={line === product.slug} onClick={() => setLine(product.slug)}>{product.name}</button>)}
        </div>
        <div className={`${styles.types} ds-chip-row`} role="group" aria-label="Pack">
          <button type="button" aria-pressed={pack === "all"} onClick={() => setPack("all")}>All packs</button>
          {PACKS.map((value) => <button key={value} type="button" aria-pressed={pack === value} onClick={() => setPack(value)}>{value}</button>)}
        </div>
      </div>

      <p className={styles.count} role="status">{visible.length} {visible.length === 1 ? "product" : "products"}</p>

      {visible.length === 0 ? (
        <p className={styles.empty}>Nothing matches. Try another filter or <SiteLink href="/contacts">ask our team</SiteLink>.</p>
      ) : (
        <ul className={styles.grid}>
          {visible.map((sku, index) => {
            const count = inCart(sku);
            const priced = sku.amount !== null;
            return (
              <li key={sku.key} className={styles.card}>
                <SiteLink href={sku.href ?? sku.product.route} className={styles.image} tabIndex={-1} aria-hidden="true">
                  {THUMBS.has(sku.product.slug)
                    // eslint-disable-next-line @next/next/no-img-element -- 128 px drink thumbnail as the placeholder until SKU photos exist
                    ? <img src={`/images/menu-${sku.product.slug}.webp`} alt="" width={128} height={128} loading={index < 8 ? "eager" : "lazy"} decoding="async" className={styles.thumb} />
                    : <ShopPackImage product={sku.product} sizes="(max-width: 719px) 46vw, 240px" eager={index < 4} />}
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
                        onClick={() => {
                          if (!addCartItem(sku.product.slug, sku.flavor, 1)) return;
                          setAdded(sku.key);
                          const layer = ((window as { dataLayer?: unknown[] }).dataLayer ??= []);
                          layer.push({ event: "add_to_cart", currency: "AED", items: [{ item_id: sku.key, item_name: sku.name, quantity: 1 }], source: "shop_grid" });
                        }}
                      >
                        <Plus /> {added === sku.key || count > 0 ? `Add (${count || 1} in cart)` : "Add"}
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    <span className={styles.wholesale}>Wholesale only</span>
                    <a href={whatsappHref(sku.name)} className="ds-btn-secondary ds-btn-sm" target="_blank" rel="noopener noreferrer" data-location="shop_get_price" data-sku={sku.key} data-fab-avoid><WhatsAppIcon size={16} /> Get price</a>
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
