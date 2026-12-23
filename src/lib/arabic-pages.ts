import arabicPages from "@/data/arabic-pages.json";
import { SITE_ORIGIN } from "@/lib/site-paths";

/**
 * The Arabic section, for the Saudi market.
 *
 * A few pages, not the whole site: these are the ones a Saudi buyer opens
 * before deciding to write to us, and translating 475 pages to prove a point
 * would leave most of them untouched for a year. The rest of the site stays
 * English and is linked from here.
 *
 * Slugs stay Latin so a link survives being pasted into WhatsApp, where an
 * encoded Arabic path turns into a wall of percent signs.
 */

export const ARABIC_ROOT = "/sa/ar";

/**
 * The list itself lives in src/data/arabic-pages.json so the deploy audits,
 * which are plain .mjs and cannot import TypeScript, count the pages from the
 * same file this module reads instead of keeping a number of their own.
 */
export type ArabicPage = {
  /** Path under the Arabic root, "" for its home page. */
  slug: string;
  /** The English page this translates, for the hreflang pair. */
  english: string;
  nav: string;
  title: string;
  description: string;
};

export const ARABIC_PAGES: readonly ArabicPage[] = arabicPages;

export function arabicPath(slug: string): string {
  return slug ? `${ARABIC_ROOT}/${slug}` : ARABIC_ROOT;
}

export function arabicUrl(slug: string): string {
  return `${SITE_ORIGIN}${arabicPath(slug)}`;
}

/** The Arabic page that translates an English route, if there is one. */
export function arabicPageForEnglish(route: string): ArabicPage | undefined {
  return ARABIC_PAGES.find((page) => page.english === route);
}
