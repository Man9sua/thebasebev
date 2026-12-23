import { pageAlternates } from "@/lib/page-alternates";
import arabicPages from "@/data/arabic-pages.json";
import { SITE_ORIGIN } from "@/lib/site-paths";

/**
 * The Arabic section, for the Saudi market.
 *
 * Six pages, not the whole site: these are the ones a Saudi buyer opens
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

/**
 * Title, description, canonical and the hreflang pair for one Arabic page.
 *
 * The pair is the point: without it Google sees an Arabic page and an English
 * page covering the same thing on the same site and picks one. x-default
 * stays on the English page, which is the whole catalogue.
 */
export function arabicMetadata(slug: ArabicPage["slug"]) {
  const page = ARABIC_PAGES.find((entry) => entry.slug === slug);
  if (!page) throw new Error(`No Arabic page for slug "${slug}"`);

  return {
    title: page.title,
    description: page.description,
    alternates: {
      canonical: arabicUrl(slug),
      // The same list its English page prints. A shorter list of its own left the
      // pair one-sided: the English, Russian and Malay pages named this one, it
      // named only two of them back, and Google drops a link that is not returned.
      languages: pageAlternates(page.english),
    },
  };
}
