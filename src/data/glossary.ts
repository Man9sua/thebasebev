import glossaryContent from "./glossary-content.json";
import { glossaryPublicPath, withPublicCanonical } from "@/lib/post-paths";
import { BLOG_POSTS, resolveBlogPath } from "@/data/blog";
import { seoDescription, seoTitle } from "@/lib/seo-text";
import { GLOSSARY_EXTRAS } from "./glossary-extras";
import { GENERATED_GLOSSARY_EXTRAS } from "./glossary-generated";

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
  /** The Semrush keyword a generated term answers, and its UAE searches a month. */
  keyword?: string;
  volume?: number;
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
  const slug = path.split("/").at(-1) ?? "";
  const extra = GLOSSARY_EXTRAS[slug] ?? GENERATED_GLOSSARY_EXTRAS[slug];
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
};
// The old site ended every drink term with "Read more: Chai Latte Solutions", even Spanish latte or matcha.
// These terms point at the product or recipe their reader wants instead. The source text stays as it was.
const READ_MORE_BY_TERM: Readonly<Record<string, { text: string; href: string }>> = {
  "spanish latte": { text: "Spanish Latte Recipe for Cafés", href: "/tpost/tbc2890362-spanish-latte-for-cafes-builds" },
  "matcha latte": { text: "Matcha Powder for Cafés", href: "/matcha" },
  "ceremonial vs culinary matcha": { text: "Matcha Powder for Cafés", href: "/matcha" },
  genmaicha: { text: "Matcha Powder for Cafés", href: "/matcha" },
  hojicha: { text: "Pure Matcha, Hojicha and Ube Powders", href: "/pure-powders" },
  "taro latte": { text: "Pure Matcha, Hojicha and Ube Powders", href: "/pure-powders" },
  "ube latte": { text: "Pure Matcha, Hojicha and Ube Powders", href: "/pure-powders" },
  "pistachio latte": { text: "Pistachio Cream Latte Recipe", href: "/tpost/tbfc21ea6f-pistachio-cream-latte-recipe" },
  "thai tea": { text: "Iced Tea Powder for Cafés", href: "/iced-tea" },
  "raf coffee": { text: "Raf Coffee Powder for Cafés", href: "/raf-coffee" },
  "bubble tea": { text: "Brown Sugar Bubble Tea Recipe", href: "/tpost/tbca056825-brown-sugar-bubble-tea-recipe" },
  "tapioca pearls": { text: "Brown Sugar Bubble Tea Recipe", href: "/tpost/tbca056825-brown-sugar-bubble-tea-recipe" },
  "cheese foam": { text: "Cold Foam and Cheese Foam Powder", href: "/cold-foam" },
};
const TERM_BY_TITLE = new Map(entries.map((entry) => [entry.title.toLowerCase(), entry.path]));
const POST_BY_TITLE = new Map(BLOG_POSTS.map((post) => [post.title.toLowerCase(), post.path]));

type GlossaryReference = { lead: string; items: { text: string; href?: string }[] };

export function glossaryReference(text: string, term?: string): GlossaryReference | null {
  const [, lead, rest] = /^(Read more|Related terms): (.+)$/.exec(text) ?? [];
  if (!lead) return null;
  const pointed = lead === "Read more" && term ? READ_MORE_BY_TERM[term.toLowerCase()] : undefined;
  if (pointed) return { lead, items: [{ text: pointed.text, href: pointed.href.startsWith("/tpost/") ? resolveBlogPath(pointed.href) ?? undefined : pointed.href }] };
  if (lead === "Related terms") return { lead, items: rest.split(", ").map((term) => ({ text: term, href: TERM_BY_TITLE.get(term.trim().toLowerCase()) })) };
  const name = rest.trim().toLowerCase();
  const moved = READ_MORE[name];
  const href = POST_BY_TITLE.get(name) ?? (moved?.startsWith("/tpost/") ? resolveBlogPath(moved) ?? undefined : moved);
  return { lead, items: [{ text: rest, href }] };
}

const ENTRY_BY_SLUG = new Map(entries.map((entry) => [entry.path.split("/").at(-1) ?? "", entry]));

// A generated term names its related terms; the rest get the newest terms of their category.
export function getRelatedGlossaryEntries(entry: GlossaryEntry, limit = 3) {
  if (limit <= 0) return [];
  const slug = entry.path.split("/").at(-1) ?? "";
  const named: GlossaryEntry[] = [];
  for (const related of GENERATED_GLOSSARY_EXTRAS[slug]?.related ?? []) {
    const found = ENTRY_BY_SLUG.get(related);
    if (found && found.uid !== entry.uid) named.push(found);
  }
  const sameCategory = entries.filter(
    (candidate) => candidate.uid !== entry.uid && candidate.category === entry.category && !named.includes(candidate),
  );
  return [...named, ...sameCategory].slice(0, limit);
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
  searchText: [entry.title, entry.excerpt, categoryLabel(entry.category), entry.bodyText.slice(0, 300)].join(" ").toLocaleLowerCase("en"),
}));
