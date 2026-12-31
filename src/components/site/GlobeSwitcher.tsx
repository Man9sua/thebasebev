"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { DISTRIBUTOR_MARKETS } from "@/data/distributor-markets";
import { switchLanguage, switchMarket, type LanguageCode } from "@/i18n/languages";
import { saveLanguagePreference } from "@/i18n/preference";
import { saveMarketPreference } from "@/lib/market-preference";
import { useLanguages } from "@/components/lang/useLanguages";
import { useCountryCode } from "./useCountryCode";
import styles from "./GlobeSwitcher.module.css";

function GlobeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.3 2.4 3.5 5.2 3.5 8.5s-1.2 6.1-3.5 8.5c-2.3-2.4-3.5-5.2-3.5-8.5s1.2-6.1 3.5-8.5Z" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Country and language behind one globe.
 *
 * Monin keeps the region under a globe and the language in a separate corner widget,
 * so people look for the language under the globe and do not find it. Here both sit
 * in one panel, side by side (Krug, Don't Make Me Think: one place for one question).
 * Country decides prices, contacts and delivery; language decides only the words,
 * so they stay two lists. Every language is written in itself, the way Apple's
 * country page does it. The current choice is marked, nothing else is coloured.
 */
export function GlobeSwitcher({
  variant = "icon",
  countryLabel = "Country",
  languageLabel = "Language",
  className,
}: {
  variant?: "icon" | "row";
  countryLabel?: string;
  languageLabel?: string;
  className?: string;
}) {
  const country = useCountryCode();
  const { pathname, language, all } = useLanguages();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const onDown = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open, close]);

  const here = () => `${window.location.pathname}${window.location.search}${window.location.hash}`;

  function chooseCountry(code: string) {
    if (code === country) return close();
    saveMarketPreference(code);
    // A full load: next.config rewrites markets onto the UAE document, so a soft push
    // would keep showing the market the page was rendered for.
    window.location.assign(switchMarket(here(), code));
  }

  function chooseLanguage(code: LanguageCode) {
    if (code === language) return close();
    saveLanguagePreference(code);
    window.location.assign(switchLanguage(pathname, code));
  }

  const languageName = all.find((item) => item.code === language)?.name ?? "English";
  const countryName = DISTRIBUTOR_MARKETS.find((market) => market.code === country)?.name ?? country;
  const title = `${countryLabel}, ${languageLabel}`;

  return (
    <div ref={wrapRef} className={[styles.wrap, variant === "row" ? styles.rowWrap : "", className].filter(Boolean).join(" ")}>
      <button
        type="button"
        className={variant === "row" ? styles.row : styles.trigger}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`${title}: ${countryName}, ${languageName}`}
        onClick={() => setOpen((value) => !value)}
      >
        <GlobeIcon />
        <span className={styles.code} aria-hidden="true">{variant === "row" ? `${countryName}, ${languageName}` : `${country} / ${language.toUpperCase()}`}</span>
      </button>

      {open && (
        <div id={panelId} className={styles.panel} role="dialog" aria-label={title}>
          <section>
            <h2 className={styles.heading}>{countryLabel}</h2>
            <ul className={styles.list}>
              {DISTRIBUTOR_MARKETS.map((market) => (
                <li key={market.code}>
                  <button type="button" className={styles.option} aria-current={market.code === country ? "true" : undefined} onClick={() => chooseCountry(market.code)}>
                    {market.name}
                  </button>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className={styles.heading}>{languageLabel}</h2>
            <ul className={styles.list}>
              {all.map((item) => (
                <li key={item.code}>
                  <button type="button" lang={item.code} className={styles.option} aria-current={item.code === language ? "true" : undefined} onClick={() => chooseLanguage(item.code)}>
                    {item.name}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
