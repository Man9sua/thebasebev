"use client";

import { switchLanguage } from "@/i18n/languages";
import { saveLanguagePreference } from "@/i18n/preference";
import styles from "./LanguageLinks.module.css";
import { useLanguages } from "./useLanguages";

/** Every language by its own name, each one a link to this page in that language. No flags: a flag is a country. */
export function LanguageLinks({ className, label = "Language" }: { className?: string; label?: string }) {
  const { pathname, language, all } = useLanguages();
  return (
    <nav className={[styles.links, className].filter(Boolean).join(" ")} aria-label={label} data-not-a-button>
      {all.map(({ code, name }) => (
        <a key={code} href={switchLanguage(pathname, code)} lang={code} hrefLang={code} aria-current={code === language ? "true" : undefined} onClick={() => saveLanguagePreference(code)}>{name}</a>
      ))}
    </nav>
  );
}
