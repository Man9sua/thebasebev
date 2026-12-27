"use client";

import { useMemo, useState } from "react";
import { useCart } from "@/components/cart/useCart";
import { DeliveryProgress } from "@/components/shop/DeliveryProgress";
import { Money } from "@/components/shop/Money";
import { QuantityInput } from "@/components/shop/QuantityInput";
import { ShopPackImage } from "@/components/shop/ShopPackImage";
import { Bolt } from "@/components/site/Icons";
import { SiteLink } from "@/components/site/SiteLink";
import { useUaePrices } from "@/components/site/UaePrice";
import { useCountryCode } from "@/components/site/useCountryCode";
import { SITE_FACTS } from "@/content/site-facts";
import { cartonFor } from "@/lib/carton";
import { SHOP_MAX_QUANTITY, SHOP_PRODUCTS, type ShopProduct } from "@/data/shop";
import skuPathData from "@/data/sku-paths.json";
import { addCartItem, setCartItemQuantity } from "@/lib/cart-store";
import { lineTitle } from "@/lib/checkout-form";
import { LINE_ORDER, SHORT_LINE_NAMES } from "@/lib/line-order";
import { matchByWords, searchWords } from "@/lib/search-text";
import { getShopPackLabel, getShopQuote, getShopUnitAmount, lineInclVat, withVat } from "@/lib/shop-payment";
import { trackAddToCart } from "@/lib/tracking";
import { PreparedOrder, ShareOrder, useOrderLink } from "./PreparedOrder";
import { RepeatOrder } from "./RepeatOrder";
import styles from "./QuickOrderPage.module.css";

// The whole price list on one page, for a café that already knows what it needs.
// It writes to the same cart as the shop, so a basket started anywhere shows up here.

type Row = { key: string; product: ShopProduct; flavour: string; name: string; pack: string; amount: number; href: string; words: readonly string[] };
type Group = { slug: string; label: string; product: ShopProduct; rows: readonly Row[]; onRequest: number };

const paths = skuPathData as Record<string, string>;

const GROUPS: readonly Group[] = LINE_ORDER.flatMap((slug) => {
  const product = SHOP_PRODUCTS.find((item) => item.slug === slug);
  if (!product) return [];
  const label = SHORT_LINE_NAMES[slug] ?? product.name;
  const rows = product.flavors.flatMap((flavour) => {
    const amount = getShopUnitAmount(slug, undefined, flavour);
    if (amount === null) return [];
    return [{
      key: `${slug}::${flavour}`, product, flavour, name: lineTitle(product.name, flavour), amount,
      pack: getShopPackLabel(slug, flavour) ?? product.format,
      href: paths[`${slug}|${flavour}`] ?? product.route,
      words: searchWords(`${product.name} ${label} ${flavour} ${slug}`),
    }];
  });
  return rows.length ? [{ slug, label, product, rows, onRequest: product.flavors.length - rows.length }] : [];
});
const ROWS = GROUPS.flatMap((group) => group.rows);

function change(row: Row, next: number, previous: number) {
  if (next > previous) trackAddToCart({ line: row.product.slug, flavour: row.flavour, name: row.name, quantity: next - previous, unitAmount: row.amount, source: "quick_order" });
  if (previous === 0 && next > 0) addCartItem(row.product.slug, row.flavour, next);
  else setCartItemQuantity(row.product.slug, row.flavour, next);
}

export function QuickOrderPage() {
  const country = useCountryCode();
  const buying = country === "AE";
  // In a country with its own distributor the UAE price is not the price, so the list shows products only.
  const uaePrices = useUaePrices();
  const cart = useCart();
  const prepared = useOrderLink();
  const [query, setQuery] = useState("");

  const quantities = useMemo(() => new Map(cart.items.map((item) => [`${item.slug}::${item.flavor}`, item.quantity])), [cart.items]);
  const found = useMemo(() => {
    const search = query.trim().toLowerCase();
    return search ? new Set(matchByWords(ROWS, search, (row) => row.words).map((row) => row.key)) : null;
  }, [query]);
  const groups = GROUPS.map((group) => ({ ...group, rows: found ? group.rows.filter((row) => found.has(row.key)) : group.rows })).filter((group) => group.rows.length);

  const chosen = ROWS.filter((row) => quantities.has(row.key));
  const packs = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const quote = getShopQuote({ kind: "products", country, shippingMethod: "standard", items: cart.items });
  const checkoutHref = `/checkout?country=${encodeURIComponent(country)}`;

  return (
    <main id="main" className={styles.page}>
      <header className={styles.intro}>
        <span className={styles.mark}><Bolt size={26} /></span>
        <div>
          <h1 className={styles.title}>Quick order</h1>
          <p className={styles.lede}>{buying ? `${ROWS.length} products on one page. Set the quantities and check out. Prices include VAT.` : uaePrices ? `${ROWS.length} products and their UAE prices on one page. Prices include VAT.` : `${ROWS.length} products on one page. Our distributor in your country names the prices.`}</p>
        </div>
      </header>
      {!buying && <p className={styles.away}>Online ordering works in the UAE. <SiteLink href="/find-your-distributor">Find your distributor</SiteLink> for other countries.</p>}
      {buying && (prepared
        ? <PreparedOrder items={prepared.items} skipped={prepared.skipped} cart={cart.items} ready={cart.ready} />
        : <RepeatOrder cart={cart.items} ready={cart.ready} />)}

      <div className={styles.tools}>
        <label className={styles.search}>
          <span className="tbb-visually-hidden">Search products or flavours</span>
          <input name="quickorderpage-search-a-product-or" type="search" placeholder="Search a product or flavour" value={query} autoComplete="off" onChange={(event) => setQuery(event.currentTarget.value)} />
        </label>
        {/* Jump links, not calls to action: they scroll the page rather than
            commit to anything, so they sit outside the button system the way
            the header skip link does. */}
        <nav className={styles.jumps} aria-label="Product lines" data-not-a-button>
          {groups.map((group) => (
            <a key={group.slug} href={`#q-${group.slug}`} onClick={(event) => {
              event.preventDefault();
              document.getElementById(`q-${group.slug}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}>
              <span className={styles.jumpPack}><ShopPackImage product={group.product} sizes="24px" thumb /></span>{group.label}
            </a>
          ))}
        </nav>
      </div>

      <div className={styles.layout}>
        <div>
          <p className="tbb-visually-hidden" role="status">{found ? `${found.size} products found` : ""}</p>
          {groups.length === 0 && <p className={styles.nothing}>Nothing matches. Check the spelling or <SiteLink href="/contacts">ask our team</SiteLink>.</p>}
          {groups.map((group) => (
            <section key={group.slug} id={`q-${group.slug}`} className={styles.group} aria-labelledby={`q-${group.slug}-title`}>
              <h2 id={`q-${group.slug}-title`} className={styles.groupTitle}>{group.label}</h2>
              <ul className={styles.rows}>
                {group.rows.map((row) => {
                  const box = cartonFor(row.product.slug)?.box;
                  const count = buying ? quantities.get(row.key) ?? 0 : 0;
                  return (
                    <li key={row.key} className={styles.row} data-chosen={count > 0 || undefined}>
                      <SiteLink href={row.href} className={styles.product}>
                        <span className={styles.pack}><ShopPackImage product={row.product} flavor={row.flavour} sizes="52px" thumb /></span>
                        <span className={styles.words}><strong>{row.flavour}</strong><span>{row.pack}</span></span>
                      </SiteLink>
                      {uaePrices && <Money minor={withVat(row.amount)} className={styles.price} />}
                      {buying && (
                        <div className={styles.stepper} role="group" aria-label={`${row.name} quantity`} data-fab-avoid>
                          {count > 0 && <>
                            <button type="button" aria-label={`Remove one ${row.name}`} onClick={() => change(row, count - 1, count)}>−</button>
                            <QuantityInput label={`${row.name} quantity`} value={count} onChange={(next) => change(row, next, count)} />
                          </>}
                          <button type="button" className={styles.more} disabled={count >= SHOP_MAX_QUANTITY} aria-label={`Add one ${row.name}`} onClick={() => change(row, count + 1, count)}>+</button>
                          {box && <button type="button" data-not-a-button className={styles.box} disabled={count + box > SHOP_MAX_QUANTITY} aria-label={`+ box ${box}, ${row.name}`} onClick={() => change(row, count + box, count)}>+ box {box}</button>}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
              {group.onRequest > 0 && !found && (
                <p className={styles.request}><SiteLink href={group.product.route}>{group.onRequest} more {group.onRequest === 1 ? "flavour" : "flavours"}</SiteLink>, price on request</p>
              )}
            </section>
          ))}
        </div>

        {buying && (
          <aside className={styles.basket} aria-labelledby="quick-basket-title" data-empty={packs === 0 || undefined}>
            <h2 id="quick-basket-title" className={styles.basketTitle}>Your order</h2>
            {packs === 0 ? <p className={styles.hint}>Press + next to a product. {SITE_FACTS.delivery.uae}</p> : (
              <>
                <ul className={styles.chosen}>
                  {chosen.map((row) => {
                    const count = quantities.get(row.key) ?? 0;
                    return <li key={row.key}><span>{row.name} × {count}</span><Money minor={lineInclVat(row.amount, count)} /></li>;
                  })}
                </ul>
                {quote.subtotal !== null && <div className={styles.progress}><DeliveryProgress subtotal={quote.subtotal} /></div>}
                {quote.total !== null && quote.shipping !== null && (
                  <dl className={styles.totals}>
                    <div><dt>Delivery, incl. VAT</dt><dd>{quote.shipping === 0 ? "Free" : <Money minor={withVat(quote.shipping)} />}</dd></div>
                    <div className={styles.total}><dt>Total</dt><dd><Money minor={quote.total} /></dd></div>
                  </dl>
                )}
                <div className={styles.go} data-fab-avoid>
                  <p><strong>{packs} {packs === 1 ? "pack" : "packs"}</strong>{quote.total !== null && <Money minor={quote.total} />}</p>
                  <SiteLink href={checkoutHref} className="ds-btn-primary">Checkout</SiteLink>
                  <ShareOrder cart={cart.items} className={styles.shareRow} />
                </div>
              </>
            )}
          </aside>
        )}
      </div>
    </main>
  );
}
