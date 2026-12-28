"use client";

import { switchLanguage, type LanguageCode } from "@/i18n/languages";
import { saveLanguagePreference } from "@/i18n/preference";
import styles from "./LanguageSelect.module.css";
import { useLanguages } from "./useLanguages";

/**
 * The language of the page as one control for the header.
 *
 * A row of names stopped fitting beside the menu once there were more than a few of them.
 * The footer uses it too; the phone menu still lists every language as a link,
 * and every page names its other languages in its hreflang links for search engines.
 */
export function LanguageSelect({ className, label = "Language" }: { className?: string; label?: string }) {
  const { pathname, language, all } = useLanguages();

  function go(code: LanguageCode) {
    if (code === language) return;
    saveLanguagePreference(code);
    // A full load: the language is part of the address, the same as with the links.
    window.location.assign(switchLanguage(pathname, code));
  }

  return (
    <select name="language" data-quiet className={[styles.select, className].filter(Boolean).join(" ")} value={language} aria-label={label} onChange={(event) => go(event.target.value as LanguageCode)}>
      {all.map(({ code, name }) => <option key={code} value={code} lang={code}>{name}</option>)}
    </select>
  );
}
