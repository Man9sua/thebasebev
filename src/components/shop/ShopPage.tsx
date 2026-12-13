"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { trackEvent } from "@/lib/tracking";
import skuPathData from "@/data/sku-paths.json";
import { createPortal } from "react-dom";
import { useCart } from "@/components/cart/useCart";
import { SiteLink } from "@/components/site/SiteLink";
import { useCountryCode } from "@/components/site/useCountryCode";
import { useOverlay } from "@/components/site/useOverlay";
import { MARKETS } from "@/lib/site-config";
import {
  SHOP_PRODUCTS,
  SHOP_MAX_QUANTITY,
  SHOP_MAX_LINES,
  getShopProduct,
  type ShopProduct,
} from "@/data/shop";
import {
  addCartItem,
  cartLineKey,
  removeCartItem,
  setCartItemQuantity,
  type CartItem,
} from "@/lib/cart-store";
import { formatShopMoney, getShopUnitAmount, getShopStartingPriceLabel, getShopQuote, getShopPackLabel, UAE_DELIVERY_TIMING } from "@/lib/shop-payment";
import { combineShopBaskets, shopBasketKey, type ShopBasketItem } from "@/lib/shop-basket";
import { ShopPackImage } from "./ShopPackImage";
import { QuantityInput } from "./QuantityInput";
import { DeliveryProgress } from "./DeliveryProgress";
import styles from "./ShopPage.module.css";

function itemCount(items: readonly CartItem[]) {
  return items.reduce((count, item) => count + item.quantity, 0);
}

function subtotal(items: readonly CartItem[]) {
  let total = 0;
  for (const item of items) {
    const amount = getShopUnitAmount(item.slug, undefined, item.flavor);
    if (amount === null) return null;
    total += amount * item.quantity;
  }
  return total;
}

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

const SEARCH_PRODUCTS = SHOP_PRODUCTS.map((product) => ({
  product,
  text: normalize(`${product.name} ${product.flavors.join(" ")}`),
}));

const GROUPS = [
  { id: "all", label: "All", slugs: [] },
  { id: "hot", label: "Hot drinks", slugs: ["matcha", "raf-coffee", "chocolate", "cream-latte", "chai-latte", "tea", "vending"] },
  { id: "cold", label: "Cold drinks", slugs: ["milkshake", "iced-tea", "frappe", "cordial"] },
  { id: "syrup", label: "Syrups & toppings", slugs: ["sugar-syrup", "sugar-free", "jam", "topping", "garnish", "puree", "sauce"] },
  { id: "functional", label: "Functional", slugs: ["colour-collection", "add-ons", "electrolyte"] },
  { id: "retail", label: "150 g retail packs", slugs: ["at-home"] },
];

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

const skuPaths = skuPathData as Record<string, string>;

function changeQuantity(slug: string, flavor: string, quantity: number, previous: number) {
  if (quantity > previous) trackEvent("add_to_cart", { currency: "AED", items: [{ item_id: `${slug}/${flavor}`, item_variant: flavor, quantity: quantity - previous }] });
  if (previous === 0 && quantity > 0) addCartItem(slug, flavor, quantity);
  else setCartItemQuantity(slug, flavor, quantity);
}

export function ProductCard({ product, count = 0, onChoose, eager = false, disabled = false }: {
  product: ShopProduct; count?: number; onChoose?: () => void; eager?: boolean; disabled?: boolean;
}) {
  const image = <ShopPackImage product={product} sizes={onChoose ? "clamp(168px, 19vw, 200px)" : "(max-width: 719px) calc((100vw - 44px) / 2), (max-width: 1100px) 28vw, 280px"} eager={eager} />;
  const tileStyle = { backgroundColor: product.backgroundColor };
  return (
    <article className={onChoose ? `${styles.card} ${styles.compactCard}` : styles.card} data-shop-product={product.slug}>
      {onChoose ? <button type="button" className={styles.tile} style={tileStyle} aria-label={`Choose ${product.name} flavours`} tabIndex={-1} disabled={disabled} onClick={onChoose}>{image}</button>
        : <SiteLink className={styles.tile} style={tileStyle} href={product.route} aria-label={product.name} tabIndex={-1}>{image}</SiteLink>}
      <div className={styles.info}>
        {onChoose ? <h3 className={styles.name}>{product.name}</h3> : <h2 className={styles.name}><SiteLink href={product.route}>{product.name}</SiteLink></h2>}
        <span className={styles.price} data-shop-price>{getShopStartingPriceLabel(product.slug)}</span>
      </div>
      {onChoose && <button className={`${styles.control} ${styles.cardAction} ${count > 0 ? styles.inCart : ""}`} type="button" aria-haspopup="dialog" data-shop-choose={product.slug} disabled={disabled} onClick={onChoose}>
        {count > 0 ? `${count} in cart, edit` : "Choose flavours"}
      </button>}
    </article>
  );
}

export function FlavourPicker({ product, items, totalLines, onClose }: { product: ShopProduct; items: readonly CartItem[]; totalLines: number; onClose: () => void }) {
  const overlay = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const dismiss = useRef<HTMLButtonElement>(null);
  const id = useId();
  useOverlay(true, onClose, panel, dismiss);
  useEffect(() => {
    const viewport = window.visualViewport;
    const element = overlay.current;
    if (!viewport || !element) return;
    const fitViewport = () => {
      element.style.setProperty("--picker-height", `${viewport.height}px`);
      element.style.setProperty("--picker-top", `${viewport.offsetTop}px`);
    };
    fitViewport();
    viewport.addEventListener("resize", fitViewport);
    viewport.addEventListener("scroll", fitViewport);
    return () => {
      viewport.removeEventListener("resize", fitViewport);
      viewport.removeEventListener("scroll", fitViewport);
    };
  }, []);
  const lines = items.filter((item) => item.slug === product.slug);
  const quantities = new Map(lines.map((line) => [line.flavor, line.quantity]));
  const count = itemCount(lines);
  const full = totalLines >= SHOP_MAX_LINES;

  return createPortal(
    <div className={`${styles.page} ${styles.overlay} ${styles.pickerOverlay}`} ref={overlay} data-shop-picker={product.slug}>
      <button className={styles.scrim} type="button" tabIndex={-1} aria-label={`Close ${product.name} flavours`} onClick={onClose} />
      <div className={styles.picker} ref={panel} role="dialog" aria-modal="true" aria-labelledby={id} tabIndex={-1}>
        <div className={styles.pickerArt} style={{ backgroundColor: product.backgroundColor }}><ShopPackImage product={product} sizes="260px" eager /></div>
        <div className={styles.pickerContent}>
          <div className={styles.pickerScroll}>
            <div className={styles.pickerHead}>
              <div className={styles.pickerCopy}>
                <h2 className={styles.pickerTitle} id={id}>{product.name} flavours</h2>
                <span className={styles.pickerMeta}>{product.format}, {getShopStartingPriceLabel(product.slug)}</span>
              </div>
              <button className={styles.dismiss} ref={dismiss} type="button" aria-label="Close flavour picker" onClick={onClose}><CloseIcon /></button>
            </div>
            <ul className={styles.flavourList} aria-label={`${product.name} flavours`}>
              {product.flavors.map((flavor) => {
                const quantity = quantities.get(flavor) ?? 0;
                const unit = getShopUnitAmount(product.slug, undefined, flavor);
                return (
                  <li className={styles.flavourRow} key={flavor} data-shop-flavor={flavor}>
                    <span className={styles.flavourName}>{skuPaths[`${product.slug}|${flavor}`] ? <SiteLink href={skuPaths[`${product.slug}|${flavor}`]}>{flavor}</SiteLink> : flavor}<small className={styles.flavourPrice}>{unit === null ? "-" : formatShopMoney(unit)}</small></span>
                    <Quantity name={`${flavor} ${product.name}`} quantity={quantity} canAdd={!full || quantity > 0} onChange={(next) => changeQuantity(product.slug, flavor, next, quantity)} />
                  </li>
                );
              })}
            </ul>
          </div>
          <div className={styles.pickerFoot}>
            {full && <p className={styles.limitNote} role="status">This checkout supports {SHOP_MAX_LINES} different flavours. Remove a flavour to add another.</p>}
            <button className={styles.control} type="button" onClick={onClose}>{count > 0 ? `Done: ${count} in cart` : "Close"}</button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function CartDrawer({ country, countryName, items, onClose }: { country: string; countryName: string; items: readonly ShopBasketItem[]; onClose: () => void }) {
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
      <aside className={styles.drawer} role="dialog" aria-modal="true" aria-labelledby={id} ref={panel} tabIndex={-1}>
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
                  <span className={styles.lineFlavour}>{item.flavor} · {getShopPackLabel(item.slug, item.flavor) ?? product.format}</span>
                  <Quantity name={`${item.flavor} ${product.name}`} quantity={item.quantity} onChange={(next) => changeQuantity(item.slug, item.flavor, next, item.quantity)} />
                  <button className={styles.remove} type="button" aria-label={`Remove ${item.flavor} ${product.name}`} onClick={() => removeCartItem(item.slug, item.flavor)}>Remove</button>
                </div>
                <span className={styles.linePrice}>{unit === null ? "-" : formatShopMoney(unit * item.quantity)}</span>
              </li>
            );
          })}
          {items.length === 0 && <li className={styles.empty} role="status">Your cart is empty. Choose a product and its flavours to get started.</li>}
        </ul>
        {total > 0 && (
          <div className={styles.drawerFoot}>
            <dl className={styles.summary}>
              <div><dt>Subtotal</dt><dd>{quote.subtotal === null ? "-" : formatShopMoney(quote.subtotal)}</dd></div>
              <div><dt>Delivery to {countryName}</dt><dd>{quote.shipping === null ? "To be confirmed" : quote.shipping === 0 ? "Free" : formatShopMoney(quote.shipping)}</dd></div>
              <div className={styles.total}><dt>Total</dt><dd>{quote.total === null ? "To be confirmed" : formatShopMoney(quote.total)}</dd></div>
            </dl>
            <SiteLink className={styles.control} href={checkoutHref}>Checkout</SiteLink>
          </div>
        )}
      </aside>
    </div>
  );
}

export function ShopPage() {
  const country = useCountryCode();
  const countryName = MARKETS.find((market) => market.code === country)?.name ?? country;
  const cart = useCart();
  const basket = useMemo(() => combineShopBaskets(country, cart.items, []), [country, cart.items]);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("all");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const openDrawer = useCallback(() => setDrawerOpen(true), []);

  useEffect(() => {
    window.addEventListener("thebase:open-cart", openDrawer);
    return () => window.removeEventListener("thebase:open-cart", openDrawer);
  }, [openDrawer]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const frame = window.requestAnimationFrame(() => {
      setQuery(params.get("search") ?? "");
      if (params.get("cart") === "open") setDrawerOpen(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const search = normalize(query.trim());
  const products = useMemo(() => {
    const selected = GROUPS.find(entry => entry.id === group);
    return SEARCH_PRODUCTS.filter(entry => (!search || entry.text.includes(search))
      && (group === "all" || selected?.slugs.includes(entry.product.slug))).map(({ product }) => product);
  }, [search, group]);
  const total = itemCount(basket);
  const amount = subtotal(country === "AE" ? cart.items : []);

  return (
    <main className={styles.page} data-shop-page>
      <div className={styles.content}>
        <section className={styles.intro} aria-labelledby="shop-title">
          <div className={styles.introCopy}>
            <h1 className={styles.title} id="shop-title">Shop</h1>
            <p className={styles.lede}>{country !== "AE" ? "Explore our range for cafés, restaurants and hotels." : "Order online for your café, restaurant or hotel. Delivery across the UAE."}</p>
          </div>
          <label className={styles.search}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
            <span className="tbb-visually-hidden">Search products or flavours</span>
            <input type="search" data-shop-search placeholder="Search products or flavours" value={query} autoComplete="off" onChange={(event) => setQuery(event.currentTarget.value)} />
          </label>
        </section>
        {country === "AE" && <p className={styles.noticeText}>{UAE_DELIVERY_TIMING} Free delivery on product orders from AED 500.</p>}
        {country !== "AE" && <SiteLink className={`${styles.control} ${styles.outline}`} href="/find-your-distributor">Find your distributor</SiteLink>}
        <section aria-label="Shop products">
          <div className={styles.categories} role="group" aria-label="Product categories">
            {GROUPS.map(entry => <button key={entry.id} type="button" aria-pressed={group === entry.id} onClick={() => setGroup(entry.id)}>{entry.label}</button>)}
          </div>
          <p className={styles.resultCount}>{products.length} {products.length === 1 ? "product" : "products"}</p>
          <p className="tbb-visually-hidden" role="status">{search ? `${products.length} product ranges found` : ""}</p>
          {products.length > 0 ? <div className={styles.grid}>{products.map((product, index) => <ProductCard product={product} key={product.slug} eager={index < 4} />)}</div> : <p className={styles.empty}>Nothing matches “{query.trim()}”. Try a product or flavour name, or <SiteLink href="/contacts">ask our team</SiteLink>.</p>}
        </section>
        <section className={styles.quote} aria-labelledby="shop-wholesale-title">
          <div className={styles.noticeCopy}><h2 className={styles.quoteTitle} id="shop-wholesale-title">Buying wholesale?</h2><p className={styles.noticeText}>Distributor prices and private label from Dubai. We reply within one business day.</p></div>
          <SiteLink className={styles.control} href="/contacts">Get a quote</SiteLink>
        </section>
      </div>
      {total > 0 && !drawerOpen && <button className={styles.cartBar} type="button" data-shop-cart-open aria-haspopup="dialog" onClick={openDrawer}><span>{`${total} in cart, ${amount === null ? "prices pending" : formatShopMoney(amount)}`}</span><span className={styles.cartBarAction}>View cart</span></button>}
      {drawerOpen && <CartDrawer country={country} countryName={countryName} items={basket} onClose={closeDrawer} />}
    </main>
  );
}
