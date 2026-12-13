"use client";

import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import { toDefaultCountryPath } from "@/lib/country-paths";
import { MEGA_MENU, SHOP_URL } from "@/lib/site-config";
import { publicPath } from "@/lib/site-paths";
import { useOverlay } from "./useOverlay";
import overlay from "./Overlay.module.css";
import styles from "./SiteMenu.module.css";
import { WhatsAppIcon } from "./Icons";

const SECONDARY = [
  { label: "Shop all", href: SHOP_URL },
  { label: "Recipes", href: "/recipes" },
  { label: "Showroom", href: "/showroom" },
  { label: "About", href: "/about-us" },
  { label: "Resources", href: "/resources" },
  { label: "Contacts", href: "/contacts" },
] as const;

const WHATSAPP = `${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent("Hello The Base, I have a question.\nhttps://thebasebev.com/ae?utm_source=whatsapp&utm_medium=menu")}`;

// Light mega menu grouped by drink. Desktop shows all groups; on mobile each
// group is an accordion, so any line is three taps away: menu, group, line.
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
  const pathname = toDefaultCountryPath(usePathname()).replace(/\/+$/, "");
  const [expanded, setExpanded] = useState<string | null>(null);
  useOverlay(open, onClose, panelRef);

  const current = (href: string) => pathname === publicPath(href);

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

        <nav className={styles.groups} aria-label="Products">
          {MEGA_MENU.map((group) => {
            const isOpen = expanded === group.label;
            const id = `menu-${group.label.toLowerCase().replace(/[^a-z]+/g, "-")}`;
            return (
              <section key={group.label} className={styles.group} data-open={isOpen || undefined}>
                <div className={styles.groupTitle} role="heading" aria-level={2}>
                  <button type="button" aria-expanded={isOpen} aria-controls={id} onClick={() => setExpanded(isOpen ? null : group.label)}>
                    {group.label}
                    <span aria-hidden="true" className={styles.mark}>+</span>
                  </button>
                </div>
                <ul id={id} className={styles.items}>
                  {group.items.map((item) => (
                    <li key={item.label}>
                      <SiteLink
                        href={item.href}
                        className={`${styles.item} ${current(item.href) ? styles.current : ""}`}
                        aria-current={current(item.href) ? "page" : undefined}
                        onClick={onClose}
                      >
                        {item.thumb ? (
                          // eslint-disable-next-line @next/next/no-img-element -- 128 px thumbnails ship pre-sized
                          <img src={item.thumb} alt="" width={64} height={64} loading="lazy" decoding="async" className={styles.thumb} />
                        ) : (
                          <span className={styles.thumbText} aria-hidden="true">{item.label.slice(0, 1)}</span>
                        )}
                        <span>{item.label}</span>
                      </SiteLink>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </nav>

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

        <div className={styles.footer}>
          <a href={WHATSAPP} className={`${styles.whatsapp} ds-btn-secondary`} target="_blank" rel="noopener noreferrer" data-location="menu">
            <WhatsAppIcon /> WhatsApp
          </a>
          <SiteLink href="/contacts" className={`${styles.quote} ds-btn-primary`} onClick={onClose}>Get a quote</SiteLink>
        </div>
      </div>
    </div>
  );
}
