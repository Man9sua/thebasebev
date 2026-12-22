import glossaryContent from "./glossary-content.json";
import { glossaryPublicPath, withPublicCanonical } from "@/lib/post-paths";
import { resolveBlogPath } from "@/data/blog";
import { seoDescription, seoTitle } from "@/lib/seo-text";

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

const entries = (glossaryContent.entries as GlossaryEntry[]).map((entry) => {
  const path = glossaryPublicPath(entry.path);
  return {
    ...entry,
    legacyPath: entry.path,
    path,
    seo: {
      ...entry.seo,
      title: seoTitle(entry.seo?.title || entry.title),
      description: seoDescription(entry.seo?.description || entry.excerpt || ""),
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
