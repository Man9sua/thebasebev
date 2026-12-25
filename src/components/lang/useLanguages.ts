"use client";

import { usePathname } from "next/navigation";
import { useMissingPage } from "@/components/site/MissingPage";
import { useMounted } from "@/components/site/useMounted";
import { languagesIn, missingPageHome, readLanguagePath, type LanguageCode } from "@/i18n/languages";

const HAS_COUNTRY = /^\/[a-z]{2}(?:\/|$)/;

/** The page address, its language and every language this country has, English first. */
export function useLanguages() {
  const address = usePathname() ?? "/ae";
  const mounted = useMounted();
  const missing = useMissingPage();
  // /kz is served from the UAE document. Until hydration ends the links must match that HTML;
  // Saudi Arabia is built as its own site and never needs the swap.
  let pathname = mounted ? address : address.replace(/^\/(?!sa(?:\/|$))[a-z]{2}(?=\/|$)/, "/ae");
  // A missing page has no twin in another language, and its document is built at
  // /_not-found: the links used to read /_not-found/ar and lead nowhere.
  if (missing || !HAS_COUNTRY.test(pathname)) pathname = missingPageHome(mounted ? address : "/ae");
  const { country, language } = readLanguagePath(pathname);
  const all: { code: LanguageCode; name: string }[] = [{ code: "en", name: "English" }, ...languagesIn(country)];
  return { pathname, language, all };
}
