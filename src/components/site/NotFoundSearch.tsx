"use client";

import { useMemo, useState } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import { searchSite } from "@/lib/site-search";
import styles from "@/app/not-found.module.css";

// Site search on the 404 page: products, flavours and main pages, filtered as you type.
export function NotFoundSearch() {
  const [query, setQuery] = useState("");
  const results = useMemo(() => {
    return searchSite(query).slice(0, 8);
  }, [query]);
  return (
    <div className={styles.search}>
      <input name="notfoundsearch-search-the-site" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search the site" aria-label="Search the site" autoComplete="off" />
      {query.trim() && (
        results.length ? (
          <ul className={styles.results}>
            {results.map((hit) => <li key={hit.kind + hit.name}><SiteLink href={hit.href}>{hit.name}</SiteLink> <span>{hit.kind}</span></li>)}
          </ul>
        ) : <p className={styles.none}>Nothing found for “{query.trim()}”</p>
      )}
    </div>
  );
}
