import translatedPages from "@/data/translated-pages.json";
import { AR_SKU } from "@/data/ar-sku";
import { ARABIC_PAGES, arabicPageForEnglish, arabicPath } from "@/lib/arabic-pages";
import { countryCodeFromPath, switchCountryPath } from "@/lib/country-paths";
import { lineRoute } from "@/lib/line-routes";

// The languages the site speaks besides English. A language is a folder inside a country:
// /ae/ru is the UAE in Russian, /kz/ru is Kazakhstan in Russian. Country decides prices,
// contacts and delivery; language decides only the words. Kazakh, Kyrgyz, Tajik and Mongolian
// are written in Cyrillic; Uzbek, Turkmen and Azerbaijani in the Latin alphabet.
export const LANGUAGES = [
  { code: "ar", name: "العربية", dir: "rtl", locale: "ar-AE-u-nu-latn" },
  { code: "ru", name: "Русский", dir: "ltr", locale: "ru-RU" },
  { code: "ms", name: "Bahasa Melayu", dir: "ltr", locale: "ms-MY" },
  { code: "fr", name: "Français", dir: "ltr", locale: "fr-FR" },
  { code: "vi", name: "Tiếng Việt", dir: "ltr", locale: "vi-VN" },
  { code: "th", name: "ไทย", dir: "ltr", locale: "th-TH" },
  { code: "ko", name: "한국어", dir: "ltr", locale: "ko-KR" },
  { code: "ja", name: "日本語", dir: "ltr", locale: "ja-JP" },
  { code: "kk", name: "Қазақша", dir: "ltr", locale: "kk-KZ" },
  { code: "ky", name: "Кыргызча", dir: "ltr", locale: "ky-KG" },
  { code: "uz", name: "Oʻzbekcha", dir: "ltr", locale: "uz-UZ" },
  { code: "tg", name: "Тоҷикӣ", dir: "ltr", locale: "tg-TJ" },
  { code: "mn", name: "Монгол", dir: "ltr", locale: "mn-MN" },
  { code: "tk", name: "Türkmençe", dir: "ltr", locale: "tk-TM" },
  { code: "az", name: "Azərbaycanca", dir: "ltr", locale: "az-AZ" },
  { code: "es", name: "Español", dir: "ltr", locale: "es-ES" },
  { code: "pt", name: "Português", dir: "ltr", locale: "pt-BR" },
  { code: "de", name: "Deutsch", dir: "ltr", locale: "de-DE" },
  { code: "tr", name: "Türkçe", dir: "ltr", locale: "tr-TR" },
  { code: "id", name: "Bahasa Indonesia", dir: "ltr", locale: "id-ID" },
  { code: "tl", name: "Filipino", dir: "ltr", locale: "fil-PH" },
] as const;

export type TranslatedLanguage = (typeof LANGUAGES)[number]["code"];
export type LanguageCode = "en" | TranslatedLanguage;

export const languageOf = (code: string) => LANGUAGES.find((language) => language.code === code);

// English routes that exist in every language. Everything else stays in English.
// The list is JSON because the deploy audits, which are plain .mjs, count the same pages.
export const TRANSLATED_LINES: readonly string[] = translatedPages.lines;
export const TRANSLATED_ROUTES: readonly string[] = [...translatedPages.pages, ...TRANSLATED_LINES.map(lineRoute)];
const translated = new Set(TRANSLATED_ROUTES);

export const isTranslated = (route: string) => translated.has(route);

/** /matcha in Arabic, for the UAE. SiteLink moves it to the visitor's country. */
export const languagePath = (route: string, code: TranslatedLanguage) => `/ae/${code}${route === "/" ? "" : route}`;

/** Splits /kz/ru/matcha into country, language and the English route it translates. */
export function readLanguagePath(pathname: string): { country: string; language: LanguageCode; route: string } {
  const [, country = "ae", second = "", ...rest] = pathname.replace(/\/+$/, "").split("/");
  const language = languageOf(second)?.code;
  const parts = language ? rest : [second, ...rest];
  const route = `/${parts.filter(Boolean).join("/")}`;
  // The Saudi Arabic pages have slugs of their own: /sa/ar/products translates /shop.
  const saudi = country === "sa" && language ? ARABIC_PAGES.find((page) => `/${page.slug}` === route)?.english : undefined;
  return { country: country.toLowerCase(), language: language ?? "en", route: saudi ?? route };
}

/** Languages a country offers. Saudi Arabia has English and its own Arabic section. */
export const languagesIn = (country: string) => (country === "sa" ? LANGUAGES.filter(({ code }) => code === "ar") : LANGUAGES);

/** Another country, same page, same language where that country has it. */
export function switchMarket(href: string, code: string): string {
  const [, pathname, suffix] = /^([^?#]*)(.*)$/.exec(href)!;
  const { language, route } = readLanguagePath(pathname);
  const english = `${switchCountryPath(`/ae${route === "/" ? "" : route}`, code)}`;
  const available = languagesIn(code.toLowerCase()).some((item) => item.code === language);
  return `${language === "en" || !available ? english : switchLanguage(english, language)}${suffix}`;
}

/** The same page in another language, or that language's home when the page is not translated. */
export function switchLanguage(pathname: string, target: LanguageCode): string {
  const { country, route } = readLanguagePath(pathname);
  if (target === "en") return `/${country}${route === "/" ? "" : route}`;
  const twin = isTranslated(route) || (target === "ar" && AR_SKU[route]) ? route : "/";
  // Saudi Arabia keeps its own Arabic pages with the local distributor's contacts.
  if (country === "sa") return arabicPath(arabicPageForEnglish(route)?.slug ?? "");
  return `/${country}/${target}${twin === "/" ? "" : twin}`;
}

/**
 * Where the language links of a missing page lead: the home page, in the country
 * and the language the address was in. The page itself exists in no language,
 * and the 404 document is built at /_not-found, which is not a country.
 */
export function missingPageHome(address: string): string {
  const country = countryCodeFromPath(address).toLowerCase();
  const { language } = readLanguagePath(address);
  const offered = language !== "en" && languagesIn(country).some((item) => item.code === language);
  return offered ? switchLanguage(`/${country}`, language) : `/${country}`;
}

/** hreflang entries of one English route: every language that has it. */
export function languageAlternates(route: string, origin: string): Record<string, string> {
  // Product pages written in Arabic only: the pair is English and Arabic.
  if (AR_SKU[route]) return { ar: `${origin}${languagePath(route, "ar")}` };
  if (!isTranslated(route)) return {};
  return Object.fromEntries(LANGUAGES.map(({ code }) => [code, `${origin}${languagePath(route, code)}`]));
}
