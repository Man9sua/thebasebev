import ar from "./ar.json";
import fr from "./fr.json";
import ms from "./ms.json";
import vi from "./vi.json";
import th from "./th.json";
import ko from "./ko.json";
import ja from "./ja.json";
import ru from "./ru.json";
import kk from "./kk.json";
import ky from "./ky.json";
import uz from "./uz.json";
import tg from "./tg.json";
import mn from "./mn.json";
import tk from "./tk.json";
import az from "./az.json";
import es from "./es.json";
import pt from "./pt.json";
import de from "./de.json";
import tr from "./tr.json";
import id from "./id.json";
import tl from "./tl.json";
import { isTranslated, languageOf, languagePath, type LanguageCode, type TranslatedLanguage } from "./languages";

export type { LanguageCode, TranslatedLanguage } from "./languages";

// The English text is the key. Change an English text and its translations fall back to English
// until they are updated; tests/languages.test.ts lists what is missing.
type Book = { text: Record<string, string>; flavours: Record<string, string>; units: Record<string, string> };
const BOOKS: Readonly<Record<TranslatedLanguage, Book>> = { ar, ru, ms, fr, vi, th, ko, ja, kk, ky, uz, tg, mn, tk, az, es, pt, de, tr, id, tl };

type Values = Readonly<Record<string, string | number>>;
export type Translator = {
  (text: string, values?: Values): string;
  flavour(name: string): string;
  deep<T>(value: T): T;
  href(route: string): string;
  lang: LanguageCode;
  dir: "ltr" | "rtl";
  locale: string;
};

const fill = (text: string, values?: Values) => (values ? text.replace(/\{(\w+)\}/g, (whole, key: string) => String(values[key] ?? whole)) : text);
// "200 ml", "20–25 ml", "8.5 g": a number and a unit need no entry of their own.
const AMOUNT = /^(<?[\d.,\s–]+)(kcal|mg|ml|kg|g|kJ|sec|min|months)$/;
// Korean and Japanese write their own counters right after the number: 30초, 18か月. Latin units keep the space.
const TIGHT_COUNTERS: ReadonlySet<LanguageCode> = new Set(["ko", "ja"]);

const missing = new Map<LanguageCode, Set<string>>();
export const missingTexts = (lang: LanguageCode) => [...(missing.get(lang) ?? [])];

function build(lang: LanguageCode): Translator {
  const language = languageOf(lang);
  const book = language ? BOOKS[language.code] : null;
  const lookup = (text: string, kind: "text" | "flavours") => {
    if (!book || !/[a-z]/i.test(text)) return text;
    const found = book[kind][text];
    if (found) return found;
    const amount = AMOUNT.exec(text);
    const unit = amount ? book.units[amount[2]] : "";
    if (amount && unit) return `${amount[1].trim()}${TIGHT_COUNTERS.has(lang) && !/^[a-z]/i.test(unit) ? "" : " "}${unit}`;
    if (!missing.has(lang)) missing.set(lang, new Set());
    missing.get(lang)!.add(kind === "flavours" ? `flavour: ${text}` : text);
    return text;
  };
  // Keys that hold identifiers, not words for the reader.
  const skip = new Set(["flavour", "flavours", "picture", "deep", "glow", "ownDose", "href", "slug"]);
  const deep = (value: unknown): unknown => {
    if (typeof value === "string") return lookup(value, "text");
    if (Array.isArray(value)) return value.map(deep);
    if (value && typeof value === "object") {
      return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, skip.has(key) ? item : key === "label" ? lookup(String(item), "flavours") : deep(item)]));
    }
    return value;
  };
  const t = ((text: string, values?: Values) => fill(lookup(text, "text"), values)) as Translator;
  t.flavour = (name) => lookup(name, "flavours");
  t.deep = (<T,>(value: T) => (book ? deep(value) : value)) as Translator["deep"];
  t.href = (route) => (language && isTranslated(route) ? languagePath(route, language.code) : route);
  t.lang = lang;
  t.dir = language?.dir ?? "ltr";
  t.locale = language?.locale ?? "en";
  return t;
}

const translators = new Map<LanguageCode, Translator>();
export function translator(lang: LanguageCode): Translator {
  if (!translators.has(lang)) translators.set(lang, build(lang));
  return translators.get(lang)!;
}
