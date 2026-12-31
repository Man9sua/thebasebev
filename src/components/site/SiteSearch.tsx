"use client";

import { useMemo, useRef, useState } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import { PRODUCTS } from "@/data/products";
import { MAX_RESULTS, PRODUCT_HITS, resultLabel, searchAll } from "@/lib/site-search";
import { useOverlay } from "./useOverlay";
import styles from "./Overlay.module.css";
import { SITE_FACTS } from "@/content/site-facts";
import { WhatsAppIcon } from "@/components/site/Icons";

// Longer than any product name; a pasted paragraph is not a search.
const SEARCH_MAX = 80;

// What buyers type most, one tap fills the field (Krug: show people the words that work here).
const SUGGESTIONS = ["matcha", "frappe", "hot chocolate", "karak", "cold foam", "sugar free"] as const;
// The places people open search to reach.
const QUICK_LINKS = [["Price list", "/prices"], ["Recipes", "/recipes"], ["Free samples", "/request-samples"], ["Showroom", "/showroom"]] as const;

// Shown when a search finds nothing: the four lines people buy most.
const POPULAR = ["matcha", "chocolate", "milkshake", "iced-tea"].flatMap((slug) => PRODUCT_HITS.filter((hit) => hit.href === PRODUCTS.find((product) => product.slug === slug)?.route));

export function SiteSearch({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  useOverlay(open, onClose, panelRef, inputRef);
  // The panel is only clipped when closed, not unmounted, so its thumbnails were
  // fetched on every page load. Nothing is rendered until it is first opened; the
  // flag stays true afterwards so the closing animation still has its content.
  const [opened, setOpened] = useState(false);
  if (open && !opened) setOpened(true);

  const matches = useMemo(() => (opened && query.trim() ? searchAll(query) : []), [opened, query]);
  const results = matches.slice(0, MAX_RESULTS);

  const close = () => {
    setQuery("");
    onClose();
  };

  return (
    <div
      ref={panelRef}
      className={`${styles.root} ${open ? styles.open : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Search"
      aria-hidden={!open}
      tabIndex={-1}
      inert={!open}
    >
      <div className={styles.body}>
        <div className={`${styles.searchRow} ${styles.item}`} style={{ transitionDelay: open ? "120ms" : "0ms" }}>
        <div className={styles.searchField}>
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.4" aria-hidden="true">
            <circle cx="11" cy="11" r="6" />
            <path d="m15.5 15.5 4 4" strokeLinecap="round" />
          </svg>
          <input name="sitesearch-search-the-site"
            ref={inputRef}
            className={styles.searchInput}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search the site"
            aria-label="Search the site"
            maxLength={SEARCH_MAX}
            autoComplete="off"
            spellCheck={false}
          />
        </div>
        {/* Cancel beside the field, as on iPhone: the way out is where the eye already is. */}
        <button type="button" className={styles.cancel} onClick={onClose} data-not-a-button>Cancel</button>
        </div>

        {/* Rendered only with the results: a lone "Popular" in the closed panel showed up in page copies and crawls. */}
        {opened && query.trim() && <span className={styles.searchLabel}>{resultLabel(matches.length)}</span>}

        {opened && !query.trim() && (
          <div className={styles.start}>
            <section aria-labelledby="search-suggest">
              <span id="search-suggest" className={styles.searchLabel}>Popular searches</span>
              <div className={styles.chips}>
                {SUGGESTIONS.map((word) => (
                  <button key={word} type="button" className={styles.chip} onClick={() => { setQuery(word); inputRef.current?.focus(); }} data-not-a-button>{word}</button>
                ))}
              </div>
            </section>
            <section aria-labelledby="search-lines">
              <span id="search-lines" className={styles.searchLabel}>Product lines</span>
              <ul className={styles.lineList}>
                {PRODUCT_HITS.slice(0, 6).map((hit) => (
                  <li key={hit.href}>
                    <SiteLink href={hit.href} className={styles.result} onClick={close}>
                      <span className={styles.pouch} style={{ backgroundImage: `url(${hit.image})` }} />
                      <span className={styles.resultName}>{hit.name}</span>
                    </SiteLink>
                  </li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="search-quick">
              <span id="search-quick" className={styles.searchLabel}>Quick links</span>
              <ul className={styles.quick}>
                {QUICK_LINKS.map(([label, href]) => <li key={href}><SiteLink href={href} onClick={close}>{label}</SiteLink></li>)}
              </ul>
            </section>
          </div>
        )}

        {!opened || !query.trim() ? null : results.length > 0 ? (
          <div className={styles.results} data-native-scroll>
            {results.map((hit, index) => (
              <span
                key={hit.kind + hit.name}
                className={styles.item}
                style={{ transitionDelay: open ? `${200 + index * 35}ms` : "0ms" }}
              >
                <SiteLink
                  href={hit.href}
                  className={styles.result}
                  onClick={close}
                >
                  <span
                    className={hit.image ? styles.pouch : styles.swatch}
                    style={hit.image ? { backgroundImage: `url(${hit.image})` } : undefined}
                  />
                  <span>
                    <span className={styles.resultName}>{hit.name}</span>
                    {hit.kind === "Page" && (
                      <span className={styles.resultKind}>{hit.kind}</span>
                    )}
                  </span>
                </SiteLink>
              </span>
            ))}
            {matches.length > results.length && (
              <SiteLink href={`/shop?search=${encodeURIComponent(query.trim())}`} className={`${styles.seeAll} ds-btn-secondary`} onClick={close}>
                See all in the shop
              </SiteLink>
            )}
          </div>
        ) : (
          <div className={styles.empty}>
            <p>Nothing found for “{query.trim()}”</p>
            <span className={styles.searchLabel}>Popular lines</span>
            <ul className={styles.emptyLines}>
              {POPULAR.map((hit) => (
                <li key={hit.href}>
                  <SiteLink href={hit.href} className={styles.result} onClick={close}>
                    <span className={styles.pouch} style={{ backgroundImage: `url(${hit.image})` }} />
                    <span className={styles.resultName}>{hit.name}</span>
                  </SiteLink>
                </li>
              ))}
            </ul>
            <a href={`${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent(`Hello The Base, I am looking for: ${query.trim()}`)}`} className="ds-btn-secondary" target="_blank" rel="noopener noreferrer" data-location="search_empty">
              <WhatsAppIcon /> Ask on WhatsApp
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
