"use client";

import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import { toDefaultCountryPath } from "@/lib/country-paths";
import { MEGA_MENU, SHOP_URL } from "@/lib/site-config";
import { publicPath } from "@/lib/site-paths";
import { useOverlay } from "./useOverlay";
import overlay from "./Overlay.module.css";
import styles from "./SiteMenu.module.css";
import { whatsappTarget } from "./FloatingWhatsApp";
import { WhatsAppIcon } from "./Icons";
import { GlobeSwitcher } from "./GlobeSwitcher";

const SECONDARY = [
  { label: "Quick order", href: "/quick-order" },
  { label: "Shop all", href: SHOP_URL },
  { label: "Recipes", href: "/recipes" },
  { label: "Showroom", href: "/showroom" },
  { label: "About", href: "/about-us" },
  { label: "Resources", href: "/resources" },
  { label: "Contacts", href: "/contacts" },
] as const;

// The menu button reaches the desk that answers this market: a Riyadh buyer goes to the distributor, not to Dubai.
function menuWhatsapp(path: string) {
  const market = /^\/([a-z]{2})(?=\/|$)/.exec(path)?.[1] ?? "ae";
  const text = `Hello The Base, I have a question.\nhttps://thebasebev.com/${market}?utm_source=whatsapp&utm_medium=menu`;
  return `${whatsappTarget(path).href}?text=${encodeURIComponent(text)}`;
}

// One drink family at a time, with large packs on plain white. The last group
// (for your business) has no products, so it stays a plain list of links.
const PRODUCT_GROUPS = MEGA_MENU.slice(0, -1);
const BUSINESS = MEGA_MENU[MEGA_MENU.length - 1]!;
export function SiteMenu({
  open,
  closing,
  onClose,
  onSearch,
}: {
  open: boolean;
  closing: boolean;
  onClose: () => void;
  onSearch?: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const rawPath = usePathname();
  const pathname = toDefaultCountryPath(rawPath).replace(/\/+$/, "");
  const [chosen, setChosen] = useState<string | null>(null);
  useOverlay(open, onClose, panelRef);

  const current = (href: string) => pathname === publicPath(href);
  const active = chosen ?? PRODUCT_GROUPS.find((group) => group.items.some((item) => current(item.href)))?.label ?? PRODUCT_GROUPS[0]!.label;

  return (
    <div
      ref={panelRef}
      className={`${overlay.root} ${styles.light} ${open ? overlay.open : ""} ${closing ? overlay.closing : ""}`}
      id="site-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
      aria-hidden={!open}
      tabIndex={-1}
      inert={!open}
    >
      <div className={`${overlay.body} ${styles.body}`}>
        <button type="button" className={styles.search} onClick={onSearch}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <span>Search products</span>
        </button>

        <div className={styles.browse}>
          <div className={styles.side}>
            <div className={styles.tabs}>
              {PRODUCT_GROUPS.map((group) => (
                <button
                  key={group.label}
                  type="button"
                  className={styles.tab}
                  aria-current={group.label === active ? "true" : undefined}
                  onClick={() => setChosen(group.label)}
                  onMouseEnter={() => setChosen(group.label)}
                >
                  {group.label}
                </button>
              ))}
            </div>
            <nav className={styles.business} aria-label={BUSINESS.label}>
              <span className={styles.businessTitle}>{BUSINESS.label}</span>
              {BUSINESS.items.map((item) => (
                <SiteLink key={item.label} href={item.href} className={styles.businessLink} onClick={onClose}>
                  {item.label}
                </SiteLink>
              ))}
            </nav>
          </div>

          <nav className={styles.panels} aria-label="Products">
            {PRODUCT_GROUPS.map((group) => (
              <ul key={group.label} className={styles.items} aria-label={group.label} hidden={group.label !== active}>
                {group.items.map((item) => (
                  <li key={item.label}>
                    <SiteLink
                      href={item.href}
                      className={`${styles.item} ${current(item.href) ? styles.current : ""}`}
                      aria-current={current(item.href) ? "page" : undefined}
                      onClick={onClose}
                    >
                      <span className={styles.picture}>
                        {item.thumb && (
                          // eslint-disable-next-line @next/next/no-img-element -- pre-sized pack cutouts
                          <img src={item.thumb} alt="" width={240} height={240} loading="lazy" decoding="async" />
                        )}
                      </span>
                      <span className={styles.name}>{item.label}</span>
                    </SiteLink>
                  </li>
                ))}
              </ul>
            ))}
          </nav>
        </div>

        <div className={styles.secondary}>
          {SECONDARY.map((item) => (
            <SiteLink
              key={item.href}
              href={item.href}
              className={`${styles.secondaryLink} ${current(item.href) ? styles.current : ""}`}
              aria-current={current(item.href) ? "page" : undefined}
              onClick={onClose}
            >
              {item.label}
            </SiteLink>
          ))}
        </div>

        {/* Phones have no globe in the header: country and language live here, named in words. */}
        <GlobeSwitcher variant="row" className={styles.globe} />

        <div className={styles.footer}>
          <a href={menuWhatsapp(rawPath)} className={`${styles.whatsapp} ds-btn-secondary`} target="_blank" rel="noopener noreferrer" data-location="menu">
            <WhatsAppIcon /> WhatsApp
          </a>
          <SiteLink href="/contacts" className={`${styles.quote} ds-btn-primary`} onClick={onClose}>Get a quote</SiteLink>
        </div>
      </div>
    </div>
  );
}
