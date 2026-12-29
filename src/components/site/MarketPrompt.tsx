"use client";

import { useEffect, useRef, useState } from "react";
import { DISTRIBUTOR_MARKETS } from "@/data/distributor-markets";
import { languageOf, languagesIn, readLanguagePath, switchLanguage, switchMarket, type TranslatedLanguage } from "@/i18n/languages";
import { preferredLanguage, readLanguagePreference, saveLanguagePreference } from "@/i18n/preference";
import { countryCodeFromPath } from "@/lib/country-paths";
import { pageMarket, readMarketPreference, saveMarketPreference } from "@/lib/market-preference";
import styles from "./MarketPrompt.module.css";

const SESSION_KEY = "tb_market_session";
const marketName = (code: string) => DISTRIBUTOR_MARKETS.find((market) => market.code === code)?.name ?? code;
const here = () => `${window.location.pathname}${window.location.search}${window.location.hash}`;

// Asked in the language it offers: the visitor may not read English at all.
const LANGUAGE_OFFER: Record<TranslatedLanguage, { text: string; yes: string; stay: string }> = {
  ar: { text: "الموقع متوفر بالعربية. هل تريد المتابعة بالعربية؟", yes: "نعم، بالعربية", stay: "English" },
  ru: { text: "Сайт есть на русском. Перейти на русскую версию?", yes: "Да, на русском", stay: "English" },
  ms: { text: "Laman ini ada dalam Bahasa Melayu. Tukar bahasa?", yes: "Ya, Bahasa Melayu", stay: "English" },
  vi: { text: "Trang web có bản tiếng Việt. Chuyển sang tiếng Việt?", yes: "Có, tiếng Việt", stay: "English" },
  th: { text: "เว็บไซต์มีภาษาไทย เปลี่ยนเป็นภาษาไทยไหม", yes: "ใช่ ภาษาไทย", stay: "English" },
  ko: { text: "이 사이트는 한국어로도 볼 수 있습니다. 한국어로 전환할까요?", yes: "네, 한국어로", stay: "English" },
  ja: { text: "このサイトは日本語でもご覧いただけます。日本語に切り替えますか？", yes: "はい、日本語で", stay: "English" },
  kk: { text: "Сайт қазақ тілінде де бар. Қазақшаға ауысасыз ба?", yes: "Иә, қазақша", stay: "English" },
  ky: { text: "Сайт кыргыз тилинде да бар. Кыргызчага которуласызбы?", yes: "Ооба, кыргызча", stay: "English" },
  uz: { text: "Sayt oʻzbek tilida ham bor. Oʻzbekchaga oʻtasizmi?", yes: "Ha, oʻzbekcha", stay: "English" },
  tg: { text: "Сайт бо забони тоҷикӣ низ дастрас аст. Ба тоҷикӣ гузарем?", yes: "Ҳа, тоҷикӣ", stay: "English" },
  mn: { text: "Сайт монгол хэл дээр бас байна. Монгол хэл рүү шилжих үү?", yes: "Тийм, монголоор", stay: "English" },
  tk: { text: "Saýt türkmen dilinde hem bar. Türkmençä geçmek isleýärsiňizmi?", yes: "Hawa, türkmençe", stay: "English" },
  az: { text: "Sayt Azərbaycan dilində də var. Azərbaycancaya keçək?", yes: "Bəli, azərbaycanca", stay: "English" },
  es: { text: "El sitio también está en español. ¿Cambiamos a español?", yes: "Sí, en español", stay: "English" },
  pt: { text: "O site também está em português. Mudamos para português?", yes: "Sim, em português", stay: "English" },
  de: { text: "Die Website gibt es auch auf Deutsch. Zu Deutsch wechseln?", yes: "Ja, auf Deutsch", stay: "English" },
  fr: { text: "Le site existe en français. Passer à la version française ?", yes: "Oui, en français", stay: "English" },
  tr: { text: "Site Türkçe olarak da var. Türkçeye geçelim mi?", yes: "Evet, Türkçe", stay: "English" },
  id: { text: "Situs ini juga tersedia dalam bahasa Indonesia. Ganti ke bahasa Indonesia?", yes: "Ya, bahasa Indonesia", stay: "English" },
  tl: { text: "Mayroon ding Filipino ang site. Lumipat sa Filipino?", yes: "Oo, sa Filipino", stay: "English" },
};

export function MarketPrompt() {
  const [suggested, setSuggested] = useState<string | null>(null);
  const [language, setLanguage] = useState<TranslatedLanguage | null>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!(suggested || language) || !bar.current) return;
    const root = document.documentElement;
    const header = document.querySelector<HTMLElement>("header[data-header-theme]");
    const measure = () => {
      root.style.setProperty("--tbb-market-prompt-height", `${bar.current?.offsetHeight ?? 0}px`);
      if (header) root.style.setProperty("--tbb-market-prompt-top", `${header.getBoundingClientRect().bottom}px`);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(bar.current);
    if (header) observer.observe(header);
    window.addEventListener("resize", measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      root.style.removeProperty("--tbb-market-prompt-height");
      root.style.removeProperty("--tbb-market-prompt-top");
    };
  }, [suggested, language]);

  useEffect(() => {
    const layer = ((window as { dataLayer?: unknown[] }).dataLayer ??= []);
    layer.push(pageMarket(window.location.pathname));
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a[data-shop-link]") : null;
      if (link) layer.push({ event: "shop_click", ...pageMarket(window.location.pathname) });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {

    const current = countryCodeFromPath(window.location.pathname);
    const preferred = readMarketPreference();

    let firstPage = false;
    try {
      firstPage = !window.sessionStorage.getItem(SESSION_KEY);
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
    }

    const page = readLanguagePath(window.location.pathname);
    const chosen = readLanguagePreference();
    if (preferred && firstPage && preferred !== current) {
      window.location.replace(switchMarket(here(), preferred));
      return;
    }
    const offered = languagesIn(page.country);
    // A visitor who chose a language comes back to it from the home page. A link to a page is never switched.
    if (chosen && chosen !== "en" && firstPage && page.language === "en" && page.route === "/" && offered.some(({ code }) => code === chosen)) {
      window.location.replace(switchLanguage(window.location.pathname, chosen));
      return;
    }
    const wanted = chosen || page.language !== "en" ? null : preferredLanguage(navigator.languages);
    if (wanted && offered.some(({ code }) => code === wanted)) {
      const frame = window.requestAnimationFrame(() => setLanguage(wanted));
      return () => window.cancelAnimationFrame(frame);
    }
    // The country strip is in English, so it stays off the translated pages. The footer has the country list.
    if (preferred || page.language !== "en") return;

    const controller = new AbortController();
    fetch("/api/geo", { signal: controller.signal, cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((body: { country?: string | null } | null) => {
        const country = body?.country?.toUpperCase();
        if (country && country !== current && DISTRIBUTOR_MARKETS.some((market) => market.code === country)) {
          setSuggested(country);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  if (language) {
    const offer = LANGUAGE_OFFER[language];
    const choose = (code: TranslatedLanguage | "en") => {
      saveLanguagePreference(code);
      if (code === "en") setLanguage(null);
      else window.location.assign(switchLanguage(window.location.pathname, code));
    };
    return (
      <div className={styles.bar} ref={bar} role="region" aria-label="Language" lang={language} dir={languageOf(language)?.dir}>
        <p className={styles.text}>{offer.text}</p>
        <div className={styles.actions}>
          <button type="button" className={styles.yes} onClick={() => choose(language)}>{offer.yes}</button>
          <button type="button" className={styles.stay} lang="en" dir="ltr" onClick={() => choose("en")}>{offer.stay}</button>
        </div>
      </div>
    );
  }

  if (!suggested) return null;

  const go = () => {
    saveMarketPreference(suggested);
    window.location.assign(switchMarket(here(), suggested));
  };
  const stay = () => {
    saveMarketPreference(countryCodeFromPath(window.location.pathname));
    setSuggested(null);
  };

  return (
    <div className={styles.bar} ref={bar} role="region" aria-label="Your country">
      <p className={styles.text}>
        Looks like you’re in {marketName(suggested)}. Go to {marketName(suggested)} site?
      </p>
      <div className={styles.actions}>
        <button type="button" className={styles.yes} onClick={go}>
          Yes
        </button>
        <button type="button" className={styles.stay} onClick={stay}>
          Stay
        </button>
      </div>
    </div>
  );
}
