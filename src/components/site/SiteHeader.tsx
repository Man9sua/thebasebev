"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { BrandMarkVertical } from "@/components/site/BrandMarkVertical";
import { SiteLink } from "@/components/site/SiteLink";
import { SiteMenu } from "@/components/site/SiteMenu";
import { SiteSearch } from "@/components/site/SiteSearch";
import { GlobeSwitcher } from "@/components/site/GlobeSwitcher";
import { useCart } from "@/components/cart/useCart";
import { useCountryCode } from "./useCountryCode";
import { SHOP_URL } from "@/lib/site-config";
import styles from "./SiteHeader.module.css";
import { OPEN_CART_EVENT } from "@/lib/cart-events";

// Loaded on the first tap, so it costs nothing to a page nobody opens it on.
const AccountPanel = dynamic(() => import("./AccountPanel").then((module) => module.AccountPanel), { ssr: false });

function AccountIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5.5 19.5c0-3.3 2.9-5.5 6.5-5.5s6.5 2.2 6.5 5.5" strokeLinecap="round" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <circle cx="11" cy="11" r="6" />
      <path d="m15.5 15.5 4 4" strokeLinecap="round" />
    </svg>
  );
}

function CartIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M4 8h16l-1.4 12H5.4L4 8ZM8 8V6a4 4 0 0 1 8 0v2" strokeLinejoin="round" /></svg>;
}

// Always visible on wide screens: the main places a buyer looks for, without opening the menu.
// Which menu item a page belongs to, so the menu shows "you are here" (Krug, Don't Make Me Think).
const SECTION_OF: readonly (readonly [string, RegExp])[] = [
  ["/shop", /^\/shop(\/|$)/],
  ["/prices", /^\/prices(\/|$)/],
  ["/recipes", /^\/recipes(\/|$)/],
  ["/menu-kits", /^\/menu-kits(\/|$)/],
  ["/horeca", /^\/(horeca|for-coffee-shops|for-chains|for-hotels)(\/|$)/],
  ["/distributors", /^\/distributors(\/|$)/],
];

const MAIN_NAV = [["Shop", "/shop"], ["Price list", "/prices"], ["Recipes", "/recipes"], ["Recipe kits", "/menu-kits"], ["For business", "/horeca"], ["Distributors", "/distributors"]] as const;

export function SiteHeader({
  overHero = false,
  productPage = false,
  noHeroScrim = false,
  darkHero = false,
}: {
  overHero?: boolean;
  productPage?: boolean;
  noHeroScrim?: boolean;
  darkHero?: boolean;
}) {
  const pathname = usePathname();
  const country = useCountryCode();
  const cart = useCart();
  const basketCount = country === "AE" ? cart.items.reduce((sum, item) => sum + item.quantity, 0) : 0;
  const plainPath = pathname.replace(/^\/[a-z]{2}(?=\/|$)/i, "") || "/";
  const currentSection = SECTION_OF.find(([, test]) => test.test(plainPath))?.[0];
  const onShop = pathname.replace(/^\/[a-z]{2}(?=\/)/i, "").replace(/\/$/, "") === SHOP_URL;
  const [pastHero, setPastHero] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuClosing, setMenuClosing] = useState(false);
  const [menuSettling, setMenuSettling] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const closeAccount = useCallback(() => setAccountOpen(false), []);
  const solid = productPage || !overHero || pastHero;
  const menuSurface = menuOpen;

  useEffect(() => {
    if (!overHero) return;
    const hero = document.querySelector("[data-hero]");
    if (!hero) return;

    const observer = new IntersectionObserver(
      ([entry]) => setPastHero(entry.intersectionRatio < 0.14),
      { threshold: [0, 0.14, 0.5, 1] },
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, [overHero, pathname]);

  const closeMenu = useCallback(() => {
    setMenuClosing(true);
    setMenuOpen(false);
  }, []);

  useEffect(() => {
    if (!menuClosing) return;
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 720;
    const timer = window.setTimeout(() => {
      setMenuClosing(false);
      setMenuSettling(true);
    }, duration);
    return () => window.clearTimeout(timer);
  }, [menuClosing]);

  useEffect(() => {
    if (!menuSettling) return;
    const frame = window.requestAnimationFrame(() => setMenuSettling(false));
    return () => window.cancelAnimationFrame(frame);
  }, [menuSettling]);

  return (
    <>
      {/* First in the tab order on every page: without it a keyboard started each
          page at the logo and walked the whole header again. Visible only when
          focused. */}
      <nav aria-label="Skip" style={{ display: "contents" }}><a href="#main" className={styles.skip} data-not-a-button>Skip to content</a></nav>
      <header
        className={[
          styles.header,
          noHeroScrim ? styles.noHeroScrim : "",
          darkHero ? styles.darkHero : "",
          solid || menuSurface || searchOpen ? styles.solid : "",
          menuSurface || menuClosing || menuSettling ? styles.menuSnap : "",
          menuOpen ? styles.open : "",
        ]
          .filter(Boolean)
          .join(" ")}
        data-header-theme={menuSurface || solid ? "light" : "hero"}
      >
        <SiteLink href="/" className={styles.logo} aria-label="The Base, home">
          <BrandMarkVertical />
        </SiteLink>

        <nav className={styles.mainNav} aria-label="Main">
          {MAIN_NAV.map(([label, href]) => <SiteLink key={href} href={href} aria-current={currentSection === href ? "page" : undefined}>{label}</SiteLink>)}
        </nav>

        <div className={styles.actions}>
          {/* One main action on every page: free samples. A quote stays in the menu and on the contacts page. */}
          <SiteLink href="/request-samples" className={`${styles.cta} ds-btn-sm`} data-location="header">
            Free samples
          </SiteLink>
          <GlobeSwitcher />
          <SiteLink
            href={`${SHOP_URL}?cart=open`}
            className={styles.action}
            data-cart-control
            aria-label={`Cart, ${basketCount} ${basketCount === 1 ? "item" : "items"}`}
            aria-haspopup={onShop ? "dialog" : undefined}
            onClick={(event) => {
              if (onShop && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
                event.preventDefault();
                setSearchOpen(false);
                setMenuOpen(false);
                window.dispatchEvent(new Event(OPEN_CART_EVENT));
              }
            }}
          >
            <CartIcon />
            {basketCount > 0 && <span className={styles.cartCount}>{basketCount}</span>}
          </SiteLink>
          <button
            type="button"
            className={styles.action}
            aria-label="Your account"
            aria-haspopup="dialog"
            aria-expanded={accountOpen}
            onClick={() => {
              setSearchOpen(false);
              if (menuOpen) closeMenu();
              setAccountOpen(true);
            }}
          >
            <AccountIcon />
          </button>

          <button
            type="button"
            className={styles.action}
            onClick={() => {
              setMenuOpen(false);
              setMenuClosing(false);
              setSearchOpen(true);
            }}
            aria-label="Search"
            aria-expanded={searchOpen}
          >
            <SearchIcon />
          </button>

          <button
            type="button"
            className={styles.action}
            onClick={() => {
              setSearchOpen(false);
              if (menuOpen) closeMenu();
              else {
                setMenuClosing(false);
                setMenuSettling(false);
                setMenuOpen(true);
              }
            }}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            <span className={styles.burgerBox}>
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>
      </header>

      <SiteMenu open={menuOpen} closing={menuClosing} onClose={closeMenu} onSearch={() => { closeMenu(); setSearchOpen(true); }} />
      {accountOpen && <AccountPanel onClose={closeAccount} />}
      <SiteSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
