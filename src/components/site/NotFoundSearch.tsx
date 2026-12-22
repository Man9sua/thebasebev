"use client";

import { useMemo, useState } from "react";
import { HIDDEN_LINES } from "@/lib/line-order";
import { SiteLink } from "@/components/site/SiteLink";
import { PRODUCTS } from "@/data/products";
import { SITE_NAV, SITE_NAV_SECONDARY } from "@/lib/site-config";
import styles from "@/app/not-found.module.css";

const HITS = [
  ...PRODUCTS.filter((product) => !HIDDEN_LINES.has(product.slug)).map((product) => ({ href: product.route, name: product.name, kind: "Product line" })),
  ...[...SITE_NAV, ...SITE_NAV_SECONDARY].map((item) => ({ href: item.href, name: item.label, kind: "Page" })),
];

// Site search on the 404 page: product lines and main pages, filtered as you type.
export function NotFoundSearch() {
  const [query, setQuery] = useState("");
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? HITS.filter((hit) => hit.name.toLowerCase().includes(q)).slice(0, 8) : [];
  }, [query]);
  return (
    <div className={styles.search}>
      <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search the site" aria-label="Search the site" autoComplete="off" />
      {query.trim() && (
        results.length ? (
          <ul className={styles.results}>
            {results.map((hit) => <li key={hit.href + hit.kind}><SiteLink href={hit.href}>{hit.name}</SiteLink> <span>{hit.kind}</span></li>)}
          </ul>
        ) : <p className={styles.none}>Nothing found for “{query.trim()}”</p>
      )}
    </div>
  );
}
