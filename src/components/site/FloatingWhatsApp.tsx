"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { readLanguagePath } from "@/i18n/languages";
import { SITE_FACTS } from "@/content/site-facts";
import { marketContacts } from "@/lib/market-contacts";
import { SITE_ORIGIN } from "@/lib/site-paths";
import styles from "./FloatingWhatsApp.module.css";

// Export and distributor pages go to the export desk; everything else to UAE sales.
const EXPORT_ROUTES = /^\/(?:distributors|find-your-distributor|export)(?:\/|$)/;
// Checkout and the order page carry their own WhatsApp button.
const HIDDEN_ROUTES = /^\/(?:checkout|order)(?:\/|$)/;

function route(pathname: string) {
  const match = /^\/([a-z]{2})(?=\/|$)/.exec(pathname);
  const { route: rest } = readLanguagePath(match ? pathname : `/ae${pathname}`);
  return { country: match ? match[1] : "ae", rest };
}

export function whatsappTarget(pathname: string) {
  const { country, rest } = route(pathname);
  // A market with its own distributor answers its own messages, export pages
  // included: sending a Riyadh buyer to the Dubai export desk only adds a
  // forward and a day.
  const local = marketContacts(country);
  if (local.company) return local.whatsapp;
  return EXPORT_ROUTES.test(rest) || country !== "ae" ? SITE_FACTS.exportWhatsapp : SITE_FACTS.whatsapp;
}

// Pages with their own WhatsApp button in the buy box (line and SKU pages) and the
// open cart drawer do not show the floating button at all.
const OWN_BUTTON = "[data-product-shop-hero], main[data-sku], [data-cart-drawer]";
// Buttons the floating button must not cover; it slides away while one is under it.
// Anything the visitor taps or types into: the button steps aside while one is under it.
const AVOID = "[data-cart-add], [data-fab-avoid], main button, main input, main select, main textarea, main a.ds-btn-primary, main a.ds-btn-secondary, main summary, footer a";
// The button is 56 px, 16 px from the right and bottom edges; the zone adds 8 px around it.
const ZONE_WIDTH = 76;
const ZONE = 76;

function useFloatingState(pathname: string, raised: boolean) {
  const [suppressed, setSuppressed] = useState(false);
  const [covering, setCovering] = useState(false);

  useEffect(() => {
    // On the shop the button sits above the cart bar, so its zone is taller.
    const zoneHeight = raised ? ZONE + 80 : ZONE;
    const visible = new Set<Element>();
    let observer: IntersectionObserver | null = null;
    const observed = new WeakSet<Element>();

    const watch = () => {
      if (!observer) return;
      for (const el of document.querySelectorAll(AVOID)) {
        if (observed.has(el)) continue;
        observed.add(el);
        observer.observe(el);
      }
    };
    const build = () => {
      observer?.disconnect();
      visible.clear();
      const { innerWidth: w, innerHeight: h } = window;
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        setCovering(visible.size > 0);
      }, { rootMargin: `-${Math.max(0, h - zoneHeight)}px 0px 0px -${Math.max(0, w - ZONE_WIDTH)}px` });
      for (const el of document.querySelectorAll(AVOID)) observer.observe(el);
    };
    const sync = () => {
      setSuppressed(Boolean(document.querySelector(OWN_BUTTON)));
      watch();
    };

    build();
    sync();
    const mutations = new MutationObserver(sync);
    mutations.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", build);
    return () => {
      observer?.disconnect();
      mutations.disconnect();
      window.removeEventListener("resize", build);
    };
  }, [pathname, raised]);

  return { suppressed, covering };
}

// Reading a paragraph is not the moment for a chat button over its last words:
// the button steps aside while the page scrolls down and comes back on the first
// scroll up, the way the browser's own toolbar does.
function useScrollingDown() {
  const [down, setDown] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    const read = () => {
      frame = 0;
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      setDown(y > last && y > 200);
      last = y;
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(read); };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  return down;
}

export function FloatingWhatsApp() {
  const pathname = usePathname() || "/";
  const raised = /^\/shop(?:\/|$)/.test(route(pathname).rest);
  const { suppressed, covering: overControl } = useFloatingState(pathname, raised);
  const covering = useScrollingDown() || overControl;
  if (HIDDEN_ROUTES.test(route(pathname).rest) || suppressed) return null;
  const target = whatsappTarget(pathname);

  // The message is built at click time so it carries the current title and SKU.
  const open = (event: React.MouseEvent<HTMLAnchorElement>) => {
    const node = document.querySelector<HTMLElement>("[data-sku]");
    const sku = node?.dataset.sku;
    const title = node?.dataset.skuName || document.title.replace(/\s*\|\s*The Base\s*$/i, "");
    const page = new URL(`${SITE_ORIGIN}${pathname}`);
    page.searchParams.set("utm_source", "whatsapp");
    page.searchParams.set("utm_medium", "floating_button");
    page.searchParams.set("utm_campaign", "site_chat");
    const text = [`Hello The Base, I have a question about ${title}.`, sku ? `SKU: ${sku}` : "", page.toString()].filter(Boolean).join("\n");
    event.currentTarget.href = `${target.href}?text=${encodeURIComponent(text)}`;
  };

  return (
    <aside aria-label="Chat" style={{ display: "contents" }}>
    <a
      className={raised ? `${styles.button} ${styles.raised}` : styles.button}
      href={target.href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={open}
      data-location="floating"
      data-hidden={covering || undefined}
      aria-hidden={covering || undefined}
      tabIndex={covering ? -1 : undefined}
      aria-label="Ask on WhatsApp"
    >
      <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
        <path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.2-.3-.2-.5-.3Z" />
      </svg>
    </a>
    </aside>
  );
}
