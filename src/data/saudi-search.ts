import texts from "./saudi-search.json";

// Saudi Arabia has its own pages: other titles, other first paragraphs, no UAE prices.
// The distributor in Riyadh answers, see src/lib/market-contacts.ts.
// The texts are in saudi-search.json. A page or a line that has a text there is a page of its own
// under /sa: it is in the sitemap and in hreflang. One without a text is a copy of the UAE page and
// points to it, see isSharedAcrossMarkets in src/lib/page-alternates.ts.
export type SaudiLine = { title: string; description: string; h1: string; intro: string };

/** Product lines by slug ("topping", not its address). */
export const SAUDI_LINES: Readonly<Record<string, SaudiLine>> = texts.lines;

/** The pages a buyer opens around a product: the home page, the catalogue and the contacts. By route. */
export const SAUDI_PAGES: Readonly<Record<string, Pick<SaudiLine, "title" | "description">>> = texts.pages;

export const saudiLine = (market: string | null | undefined, line: string) => (market === "SA" ? SAUDI_LINES[line] : undefined);
export const saudiPage = (market: string | null | undefined, route: string) => (market === "SA" ? SAUDI_PAGES[route] : undefined);
