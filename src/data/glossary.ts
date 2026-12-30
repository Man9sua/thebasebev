import glossaryContent from "./glossary-content.json";
import { glossaryPublicPath, withPublicCanonical } from "@/lib/post-paths";
import { BLOG_POSTS, resolveBlogPath } from "@/data/blog";
import { seoDescription, seoTitle } from "@/lib/seo-text";
import { GLOSSARY_EXTRAS } from "./glossary-extras";

import { categoryLabel, type GlossaryCategory } from "@/lib/glossary-labels";

export { categoryLabel, type GlossaryCategory };

export type GlossaryInline =
  | { type: "text"; text: string }
  | { type: "link"; text: string; href: string };

export type GlossaryParagraph = {
  type: "paragraph";
  content: GlossaryInline[];
};

export type GlossaryContentStatus = "published" | "empty-production-source";

export type GlossaryEntry = {
  legacyPath?: string;
  uid: string;
  path: string;
  sourceUrl: string;
  title: string;
  category: GlossaryCategory;
  published: string;
  excerpt: string;
  body: GlossaryParagraph[];
  bodyText: string;
  contentStatus: GlossaryContentStatus;
  sourceStatus: number;
  sourceRobots: string;
  sourceTextHash: string;
  seo: {
    title: string;
    sourceTitle?: string;
    description: string;
    canonical: string;
    openGraphTitle: string;
    openGraphDescription: string;
  };
};

// The old site kept the share text with its editor markup (<br style="...">). A share card shows plain text.
const plainText = (value: string | undefined) => (value ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

const entries = (glossaryContent.entries as GlossaryEntry[]).map((entry) => {
  const path = glossaryPublicPath(entry.path);
  const extra = GLOSSARY_EXTRAS[path.split("/").at(-1) ?? ""];
  return {
    ...entry,
    legacyPath: entry.path,
    path,
    seo: {
      ...entry.seo,
      title: seoTitle(extra?.title ?? (entry.seo?.title || entry.title)),
      description: seoDescription(extra?.description ?? (entry.seo?.description || entry.excerpt || "")),
      openGraphDescription: extra?.description ?? plainText(entry.seo?.openGraphDescription),
      ...(extra && { openGraphTitle: extra.title }),
      canonical: withPublicCanonical(entry.seo?.canonical, path, "https://thebasebev.com"),
    },
  };
});
const ENTRY_BY_UID = new Map(entries.map((entry) => [/^\/tpost\/([a-z0-9]+)-/i.exec(entry.legacyPath)?.[1], entry]));

export const GLOSSARY_ENTRIES: readonly GlossaryEntry[] = entries;

const ENTRY_BY_PATH = new Map(entries.map((entry) => [entry.path, entry]));

function normalizePath(value: string) {
  try {
    const url = new URL(value, "https://thebasebev.com");
    const normalized = url.pathname.replace(/\/+$/, "");
    return normalized || "/";
  } catch {
    const normalized = value.split(/[?#]/, 1)[0].replace(/\/+$/, "");
    return normalized || "/";
  }
}

export function findGlossaryEntryByPath(value: string) {
  return ENTRY_BY_PATH.get(normalizePath(value));
}

export function resolveGlossaryHref(link: string) {
  const href = link.replace(/^https?:\/\/(?:www\.)?thebasebev\.com(?=\/)/i, "");
  if (!/^\/(?:ae\/)?tpost\//.test(href) || ENTRY_BY_PATH.has(normalizePath(href))) return link;
  const uid = /^\/(?:ae\/)?tpost\/([a-z0-9]+)-/i.exec(href)?.[1];
  const entry = uid ? ENTRY_BY_UID.get(uid) : undefined;
  if (entry) return entry.path;
  // A link to a blog post (or to one that no longer exists) goes to the post or the Blog index.
  return resolveBlogPath(href) ?? "/resources/blog";
}

// The old site ended a term with "Read more: <page>" and "Related terms: A, B, C" as plain text.
// Each name that has a page today gets its link. The words stay as they were written.
// "Retail Solutions" has no page of that name now, so it stays text.
const READ_MORE: Readonly<Record<string, string>> = {
  "chai latte solutions": "/chai-latte",
  "the base commercial chai and karak base": "/chai-latte",
  "private labeling services": "/private-labeling",
  "private labeling at the base": "/private-labeling",
  // Two posts were given a new headline after the terms were written.
  "the karak tea profit playbook for horeca operators": "/tpost/251dndgsb1-the-karak-tea-profit-playbook",
  "raf coffee is ready to go global": "/tpost/41vzdz3fe1-raf-coffees-recipe-isnt-ready-to-travel",
  "raf coffee is ready to go global. its recipe is not": "/tpost/41vzdz3fe1-raf-coffees-recipe-isnt-ready-to-travel",
  // Drink terms point at the product or recipe a reader of that term wants, not all at the chai page.
  "spanish latte recipe for cafés": "/tpost/tbc2890362-spanish-latte-for-cafes-builds",
  "matcha powder for cafés": "/matcha",
  "pure matcha, hojicha and ube powders": "/pure-powders",
  "pistachio cream latte recipe": "/tpost/tbfc21ea6f-pistachio-cream-latte-recipe",
  "iced tea powder for cafés": "/iced-tea",
  "raf coffee powder for cafés": "/raf-coffee",
  "brown sugar bubble tea recipe": "/tpost/tbca056825-brown-sugar-bubble-tea-recipe",
  "cold foam and cheese foam powder": "/cold-foam",
};
const TERM_BY_TITLE = new Map(entries.map((entry) => [entry.title.toLowerCase(), entry.path]));
const POST_BY_TITLE = new Map(BLOG_POSTS.map((post) => [post.title.toLowerCase(), post.path]));

type GlossaryReference = { lead: string; items: { text: string; href?: string }[] };

export function glossaryReference(text: string): GlossaryReference | null {
  const [, lead, rest] = /^(Read more|Related terms): (.+)$/.exec(text) ?? [];
  if (!lead) return null;
  if (lead === "Related terms") return { lead, items: rest.split(", ").map((term) => ({ text: term, href: TERM_BY_TITLE.get(term.trim().toLowerCase()) })) };
  const name = rest.trim().toLowerCase();
  const moved = READ_MORE[name];
  const href = POST_BY_TITLE.get(name) ?? (moved?.startsWith("/tpost/") ? resolveBlogPath(moved) ?? undefined : moved);
  return { lead, items: [{ text: rest, href }] };
}

export function getRelatedGlossaryEntries(entry: GlossaryEntry, limit = 3) {
  if (limit <= 0) return [];
  return entries
    .filter((candidate) => candidate.uid !== entry.uid && candidate.category === entry.category)
    .slice(0, limit);
}

// What the glossary list needs on the client: no bodies, a short search text.
export type GlossaryCard = Pick<GlossaryEntry, "uid" | "path" | "title" | "category" | "published" | "excerpt" | "contentStatus"> & { searchText: string };

export const GLOSSARY_CARDS: readonly GlossaryCard[] = entries.map((entry) => ({
  uid: entry.uid,
  path: entry.path,
  title: entry.title,
  category: entry.category,
  published: entry.published,
  excerpt: entry.excerpt,
  contentStatus: entry.contentStatus,
  searchText: [entry.title, entry.excerpt, categoryLabel(entry.category), entry.bodyText.slice(0, 600)].join(" ").toLocaleLowerCase("en"),
}));
