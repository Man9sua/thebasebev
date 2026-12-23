"use client";

import { usePathname } from "next/navigation";
import { useMounted } from "@/components/site/useMounted";
import { languagesIn, readLanguagePath, switchLanguage, type LanguageCode } from "@/i18n/languages";
import { saveLanguagePreference } from "@/i18n/preference";
import styles from "./LanguageLinks.module.css";

/** Every language by its own name, each one a link to this page in that language. No flags: a flag is a country. */
export function LanguageLinks({ className, label = "Language" }: { className?: string; label?: string }) {
  const address = usePathname() ?? "/ae";
  // /kz is served from the UAE document. Until hydration ends the links must match that HTML;
  // Saudi Arabia is built as its own site and never needs the swap.
  const pathname = useMounted() ? address : address.replace(/^\/(?!sa(?:\/|$))[a-z]{2}(?=\/|$)/, "/ae");
  const { country, language } = readLanguagePath(pathname);
  const all: { code: LanguageCode; name: string }[] = [{ code: "en", name: "English" }, ...languagesIn(country)];
  return (
    <nav className={[styles.links, className].filter(Boolean).join(" ")} aria-label={label} data-not-a-button>
      {all.map(({ code, name }) => (
        <a key={code} href={switchLanguage(pathname, code)} lang={code} hrefLang={code} aria-current={code === language ? "true" : undefined} onClick={() => saveLanguagePreference(code)}>{name}</a>
      ))}
    </nav>
  );
}
