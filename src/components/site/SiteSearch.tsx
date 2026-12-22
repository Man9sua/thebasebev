"use client";

import { useMemo, useRef, useState } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import { PRODUCTS } from "@/data/products";
import { SITE_NAV, SITE_NAV_SECONDARY } from "@/lib/site-config";
import { HIDDEN_LINES } from "@/lib/line-order";
import skuPaths from "@/data/sku-paths.json";
import { useOverlay } from "./useOverlay";
import styles from "./Overlay.module.css";
import { SITE_FACTS } from "@/content/site-facts";
import { WhatsAppIcon } from "@/components/site/Icons";

type Hit = {
  href: string;
  name: string;
  kind: string;
  image: string | null;
};

const PAGE_HITS: Hit[] = [...SITE_NAV, ...SITE_NAV_SECONDARY].map((item) => ({
  href: item.href,
  name: item.label,
  kind: "Page",
  image: null,
}));

const PRODUCT_HITS: Hit[] = PRODUCTS.filter((product) => !HIDDEN_LINES.has(product.slug)).map((product) => ({
  href: product.route,
  name: product.name,
  kind: "Product",
  image: `/images/pack-${product.slug}.webp`,
}));

// Every flavour, so "pistachio" or "banana" finds the pack rather than nothing.
// The key is "<line slug>|<Flavour>"; the line's packshot stands in for the SKU.
const SKU_HITS: Hit[] = Object.entries(skuPaths as Record<string, string>).flatMap(([key, route]) => {
  const [slug, flavour] = key.split("|");
  const line = PRODUCTS.find((product) => product.slug === slug);
  if (!line || HIDDEN_LINES.has(slug)) return [];
  return [{ href: route, name: `${line.name} ${flavour}`, kind: "Flavour", image: `/images/pack-${slug}.webp` }];
});

// Shown when a search finds nothing: the four lines people buy most.
const POPULAR = ["matcha", "chocolate", "milkshake", "iced-tea"].flatMap((slug) => PRODUCT_HITS.filter((hit) => hit.href === PRODUCTS.find((product) => product.slug === slug)?.route));

function score(hit: Hit, query: string, haystack: string): number {
  const name = hit.name.toLowerCase();
  if (name === query) return 0;
  if (name.startsWith(query)) return 1;
  if (name.includes(query)) return 2;
  return haystack.includes(query) ? 3 : Number.POSITIVE_INFINITY;
}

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

  const corpus = useMemo(
    () =>
      [...PRODUCT_HITS, ...SKU_HITS, ...PAGE_HITS].map((hit) => {
        const product = PRODUCTS.find((item) => item.route === hit.href);
        return {
          hit,
          haystack: [hit.name, hit.kind, product?.headline, product?.description]
            .filter(Boolean)
            .join(" ")
            .toLowerCase(),
        };
      }),
    [],
  );

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return PRODUCT_HITS.slice(0, 6);

    return corpus
      .map((entry) => ({ ...entry, rank: score(entry.hit, normalized, entry.haystack) }))
      .filter((entry) => Number.isFinite(entry.rank))
      .sort((a, b) => a.rank - b.rank)
      .slice(0, 12)
      .map((entry) => entry.hit);
  }, [corpus, query]);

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
        <div
          className={`${styles.searchField} ${styles.item}`}
          style={{ transitionDelay: open ? "120ms" : "0ms" }}
        >
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.4" aria-hidden="true">
            <circle cx="11" cy="11" r="6" />
            <path d="m15.5 15.5 4 4" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            className={styles.searchInput}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search the site"
            aria-label="Search the site"
            autoComplete="off"
            spellCheck={false}
          />
        </div>

        <span className="tbb-label" style={{ marginTop: "1.5rem", display: "block" }}>
          {query.trim() ? `${results.length} ${results.length === 1 ? "result" : "results"}` : "Popular"}
        </span>

        {results.length > 0 ? (
          <div className={styles.results} data-native-scroll>
            {results.map((hit, index) => (
              <span
                key={hit.href + hit.kind}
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
                    {hit.kind !== "Product" && (
                      <span className={styles.resultKind}>{hit.kind}</span>
                    )}
                  </span>
                </SiteLink>
              </span>
            ))}
          </div>
        ) : (
          <div className={styles.empty}>
            <p>Nothing found for “{query.trim()}”</p>
            <span className="tbb-label">Popular lines</span>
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
