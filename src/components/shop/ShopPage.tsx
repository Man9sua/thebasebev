"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { trackAddToCart } from "@/lib/tracking";
import { useCart } from "@/components/cart/useCart";
import { RepeatOrder } from "@/components/quick-order/RepeatOrder";
import { Bolt } from "@/components/site/Icons";
import { SiteLink } from "@/components/site/SiteLink";
import { useCountryCode } from "@/components/site/useCountryCode";
import { useOverlay } from "@/components/site/useOverlay";
import { MARKETS } from "@/lib/site-config";
import {
  SHOP_MAX_QUANTITY,
  getShopProduct,
} from "@/data/shop";
import {
  addCartItem,
  cartLineKey,
  removeCartItem,
  setCartItemQuantity,
  type CartItem,
} from "@/lib/cart-store";
import { formatShopMoney, lineInclVat, getShopUnitAmount, getShopQuote, getShopPackLabel } from "@/lib/shop-payment";
import { combineShopBaskets, shopBasketKey, type ShopBasketItem } from "@/lib/shop-basket";
import { ShopPackImage } from "./ShopPackImage";
import { QuantityInput } from "./QuantityInput";
import { DeliveryProgress } from "./DeliveryProgress";
import { useDisplayCurrency } from "@/components/shop/useDisplayCurrency";
import styles from "./ShopPage.module.css";
import { SHOP_FILTER_CHOICES, ShopSkuGrid } from "./ShopSkuGrid";
import { NO_SHOP_FILTERS, readShopFilters, SHOP_SEARCH_MAX, shopFilterSearch, type ShopFilters } from "@/lib/shop-filters";
import { SITE_FACTS } from "@/content/site-facts";
import { OPEN_CART_EVENT } from "@/lib/cart-events";

function itemCount(items: readonly CartItem[]) {
  return items.reduce((count, item) => count + item.quantity, 0);
}

// With VAT, line by line: the bar shows the same Products figure as the drawer and the checkout.
function subtotalInclVat(items: readonly CartItem[]) {
  let total = 0;
  for (const item of items) {
    const amount = getShopUnitAmount(item.slug, undefined, item.flavor);
    if (amount === null) return null;
    total += lineInclVat(amount, item.quantity);
  }
  return total;
}

function CloseIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" /></svg>;
}

function Quantity({ name, quantity, canAdd = true, onChange }: { name: string; quantity: number; canAdd?: boolean; onChange: (quantity: number) => void }) {
  return (
    <div className={styles.stepper} role="group" aria-label={`${name} quantity`}>
      <button className={styles.step} type="button" disabled={quantity === 0} aria-label={`Remove one ${name}`} onClick={() => onChange(quantity - 1)}>−</button>
      <QuantityInput label={`${name} quantity`} value={quantity} disabled={!canAdd} onChange={onChange} />
      <button className={styles.step} type="button" disabled={quantity >= SHOP_MAX_QUANTITY || !canAdd} aria-label={`Add one ${name}`} onClick={() => onChange(quantity + 1)}>+</button>
    </div>
  );
}


function changeQuantity(slug: string, flavor: string, quantity: number, previous: number) {
  if (quantity > previous) trackAddToCart({ line: slug, flavour: flavor, name: `${slug} ${flavor}`, quantity: quantity - previous, source: "shop_quantity" });
  if (previous === 0 && quantity > 0) addCartItem(slug, flavor, quantity);
  else setCartItemQuantity(slug, flavor, quantity);
}

function CartDrawer({ country, countryName, items, onClose }: { country: string; countryName: string; items: readonly ShopBasketItem[]; onClose: () => void }) {
  const currency = useDisplayCurrency();
  const panel = useRef<HTMLDivElement>(null);
  const dismiss = useRef<HTMLButtonElement>(null);
  const id = useId();
  useOverlay(true, onClose, panel, dismiss);
  const quote = getShopQuote({ kind: "products", country, shippingMethod: "standard", items });
  const total = itemCount(items);
  const checkoutHref = `/checkout?country=${encodeURIComponent(country)}`;

  return (
    <div className={styles.overlay} data-shop-drawer="products">
      <button className={styles.scrim} type="button" tabIndex={-1} aria-label="Close cart" onClick={onClose} />
      <aside className={styles.drawer} data-cart-drawer role="dialog" aria-modal="true" aria-labelledby={id} ref={panel} tabIndex={-1}>
        <div className={styles.drawerHead}>
          <h2 className={styles.drawerTitle} id={id}>Cart</h2>
          <button className={styles.dismiss} ref={dismiss} type="button" aria-label="Close cart" onClick={onClose}><CloseIcon /></button>
        </div>
        {country === "AE" && quote.subtotal !== null && <div className={styles.deliveryProgress}><DeliveryProgress subtotal={quote.subtotal} /></div>}
        <ul className={styles.drawerBody}>
          {items.map((item) => {
            const product = getShopProduct(item.slug);
            if (!product) return null;
            const unit = getShopUnitAmount(item.slug, undefined, item.flavor);
            return (
              <li className={styles.cartLine} key={shopBasketKey(item)} data-shop-cart-line={cartLineKey(item.slug, item.flavor)} data-shop-line-kind={item.kind}>
                <div className={styles.lineArt} style={{ backgroundColor: product.backgroundColor }}><ShopPackImage product={product} sizes="64px" /></div>
                <div className={styles.lineCopy}>
                  <span className={styles.lineName}>{product.name}</span>
                  <span className={styles.lineFlavour}>{item.flavor}, {getShopPackLabel(item.slug, item.flavor) ?? product.format}</span>
                  <Quantity name={`${item.flavor} ${product.name}`} quantity={item.quantity} onChange={(next) => changeQuantity(item.slug, item.flavor, next, item.quantity)} />
                  <button className={styles.remove} type="button" aria-label={`Remove ${item.flavor} ${product.name}`} onClick={() => removeCartItem(item.slug, item.flavor)}>Remove</button>
                </div>
                <span className={styles.linePrice}>{unit === null ? "-" : `${formatShopMoney(lineInclVat(unit, item.quantity), currency)} incl. VAT`}</span>
              </li>
            );
          })}
          {items.length === 0 && <li className={styles.empty} role="status">Your cart is empty. Choose a product and its flavours to get started.</li>}
        </ul>
        {total > 0 && (
          <div className={styles.drawerFoot}>
            <dl className={styles.summary}>
              <div><dt>Products</dt><dd>{quote.subtotalIncl === null ? "-" : formatShopMoney(quote.subtotalIncl, currency)}</dd></div>
              <div><dt>Delivery to {countryName}</dt><dd>{quote.shippingIncl === null ? "To be confirmed" : quote.shippingIncl === 0 ? "Free" : formatShopMoney(quote.shippingIncl, currency)}</dd></div>
              <div className={styles.total}><dt>Total</dt><dd>{quote.total === null ? "To be confirmed" : formatShopMoney(quote.total, currency)}</dd></div>
              {/* VAT is inside the figures above, as it is on every price on the
                  site, so it is stated rather than added to them. */}
              <div className={styles.vatNote}><dt>Includes VAT 5%</dt><dd>{quote.vat === null ? "To be confirmed" : formatShopMoney(quote.vat, currency)}</dd></div>
            </dl>
            {/* Dollars are a reading aid; the card is charged in dirhams. Saying
                so here, before checkout, is the difference between a conversion
                and a surprise on a bank statement. */}
            {currency === "USD" && quote.total !== null && (
              <p className={styles.chargeNote}>
                Charged in AED. Your card is debited {formatShopMoney(quote.total)}.
              </p>
            )}
            {/* ds-btn-primary, not styles.control: the global normaliser matches any
                class containing _control and forces background: transparent !important,
                which left white text on the near-white drawer. The last step of the
                purchase does not get to depend on winning a specificity race. */}
            <SiteLink className={`${styles.checkout} ds-btn-primary`} href={checkoutHref}>Checkout</SiteLink>
          </div>
        )}
      </aside>
    </div>
  );
}

export function ShopPage() {
  const currency = useDisplayCurrency();
  const country = useCountryCode();
  const countryName = MARKETS.find((market) => market.code === country)?.name ?? country;
  const cart = useCart();
  const basket = useMemo(() => combineShopBaskets(country, cart.items, []), [country, cart.items]);
  const [filters, setFilters] = useState<ShopFilters>(NO_SHOP_FILTERS);
  const filtersRead = useRef(false);
  const changeFilters = useCallback((change: Partial<ShopFilters>) => setFilters((current) => ({ ...current, ...change })), []);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  // Whatever opened the cart gets the focus back when it closes. The bar at the
  // bottom is hidden while the cart is open, so the overlay alone cannot return to it.
  const returnTo = useRef<HTMLElement | null>(null);
  const drawerWasOpen = useRef(false);
  const openDrawer = useCallback(() => {
    returnTo.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setDrawerOpen(true);
  }, []);

  useEffect(() => {
    if (drawerOpen) { drawerWasOpen.current = true; return; }
    if (!drawerWasOpen.current) return;
    drawerWasOpen.current = false;
    const target = returnTo.current;
    returnTo.current = null;
    if (target?.isConnected && !target.hidden && target !== document.body) target.focus({ preventScroll: true });
  }, [drawerOpen]);

  useEffect(() => {
    window.addEventListener(OPEN_CART_EVENT, openDrawer);
    return () => window.removeEventListener(OPEN_CART_EVENT, openDrawer);
  }, [openDrawer]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const frame = window.requestAnimationFrame(() => {
      setFilters(readShopFilters(window.location.search, SHOP_FILTER_CHOICES));
      filtersRead.current = true;
      if (params.get("cart") === "open") setDrawerOpen(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  // The filters live in the address, so Back from a product returns to the same
  // list and a filtered shop can be sent as a link. Written after a pause:
  // Safari refuses more than a hundred address changes in thirty seconds.
  useEffect(() => {
    if (!filtersRead.current) return;
    const timer = window.setTimeout(() => {
      const next = shopFilterSearch(filters, window.location.search);
      if (next === window.location.search) return;
      try { window.history.replaceState(null, "", `${window.location.pathname}${next}${window.location.hash}`); }
      catch { /* The address is a convenience; the list on screen is already right. */ }
    }, 200);
    return () => window.clearTimeout(timer);
  }, [filters]);

  const total = itemCount(basket);
  const amount = subtotalInclVat(country === "AE" ? cart.items : []);

  return (
    <main id="main" className={styles.page} data-shop-page>
      <div className={styles.content}>
        <section className={styles.intro} aria-labelledby="shop-title">
          <div className={styles.introCopy}>
            <h1 className={styles.title} id="shop-title">Shop</h1>
            <p className={styles.lede}>{country !== "AE" ? "Explore our range for cafés, restaurants and hotels." : "Order online for your café, restaurant or hotel. Delivery across the UAE."}</p>
            {country === "AE" && <SiteLink className={`${styles.quick} ds-btn-secondary`} href="/quick-order"><Bolt size={18} /> Quick order on one page</SiteLink>}
          </div>
          <label className={styles.search}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
            <span className="tbb-visually-hidden">Search products or flavours</span>
            <input name="shoppage-search-products-or-flavours" type="search" data-shop-search placeholder="Search products or flavours" value={filters.search} maxLength={SHOP_SEARCH_MAX} autoComplete="off" onChange={(event) => changeFilters({ search: event.currentTarget.value })} />
          </label>
        </section>
        {/* A returning café sees its last order first and repeats it in one tap (Eyal, Hooked). New visitors see nothing here. */}
        {country === "AE" && <RepeatOrder cart={cart.items} ready={cart.ready} />}
        {country === "AE" && <p className={styles.noticeText}>{SITE_FACTS.delivery.uae}</p>}
        {country !== "AE" && <SiteLink className={`${styles.control} ${styles.outline}`} href="/find-your-distributor">Find your distributor</SiteLink>}
        <ShopSkuGrid filters={filters} onFilters={changeFilters} purchasable={country === "AE"} items={country === "AE" ? cart.items : []} />
        <section className={styles.quote} aria-labelledby="shop-wholesale-title">
          <div className={styles.noticeCopy}><h2 className={styles.quoteTitle} id="shop-wholesale-title">Buying wholesale?</h2><p className={styles.noticeText}>Distributor prices and private label from Dubai. We reply within one business day.</p></div>
          <SiteLink className={`${styles.quoteCta} ds-btn-primary`} href="/contacts">Get a quote</SiteLink>
        </section>
      </div>
      {total > 0 && <button className={styles.cartBar} type="button" hidden={drawerOpen} data-shop-cart-open aria-haspopup="dialog" onClick={openDrawer}><span>{`${total} in cart, ${amount === null ? "prices pending" : `${formatShopMoney(amount, currency)} incl. VAT`}`}</span><span className={styles.cartBarAction}>View cart</span></button>}
      {drawerOpen && <CartDrawer country={country} countryName={countryName} items={basket} onClose={closeDrawer} />}
    </main>
  );
}
