import { LANGUAGES, languageOf, type LanguageCode, type TranslatedLanguage } from "./languages";

const COOKIE = "tb_language";
const ONE_YEAR = 60 * 60 * 24 * 365;

// Browsers in these languages are offered Russian: the site has no version of its own for them.
const CLOSEST: Readonly<Record<string, TranslatedLanguage>> = { kk: "ru", ky: "ru", uz: "ru", tg: "ru", tk: "ru" };

/** The first language of the browser list that the site speaks; null when that is English or none. */
export function preferredLanguage(list: readonly string[]): TranslatedLanguage | null {
  for (const tag of list) {
    const base = tag.toLowerCase().split("-")[0];
    if (base === "en") return null;
    const match = LANGUAGES.find(({ code }) => code === base)?.code ?? CLOSEST[base];
    if (match) return match;
  }
  return null;
}

export function readLanguagePreference(): LanguageCode | null {
  const value = document.cookie.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([a-z]{2})`))?.[1] ?? "";
  return value === "en" ? "en" : languageOf(value)?.code ?? null;
}

export function saveLanguagePreference(code: LanguageCode) {
  document.cookie = `${COOKIE}=${code}; Max-Age=${ONE_YEAR}; Path=/; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
}
