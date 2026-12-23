import blogContent from "./blog-content.json";
import blogRecipeRedirects from "./blog-recipe-redirects.json";
import { blogPublicPath, withPublicCanonical } from "@/lib/post-paths";
import { seoDescription, seoTitle } from "@/lib/seo-text";
import { BLOG_PAGE_SIZE, blogPagePath } from "@/lib/blog-paging";
import { blogBrandCase } from "@/lib/brand";
import { blogLook, type BlogArt, type BlogSection } from "./blog-look";

export { BLOG_PAGE_SIZE, blogPagePath };

export type BlogInline =
  | { type: "text"; text: string; strong?: boolean; em?: boolean }
  | { type: "link"; text: string; href: string; strong?: boolean; em?: boolean };

export type BlogBlock =
  | { type: "heading"; level: number; content: BlogInline[] }
  | { type: "paragraph"; content: BlogInline[] }
  | { type: "list"; ordered: boolean; items: BlogInline[][] }
  | { type: "image"; src: string; alt: string; width?: number; height?: number }
  | { type: "video"; provider: "youtube"; id: string }
  | { type: "recipe"; title: string; sections: BlogRecipeSection[] };

export type BlogRecipeSection = { title: string; rows: { name: string; amount: string }[] };
export type BlogProductRef = { slug: string; flavor: string };

export type BlogTopic = { id: string; label: string };

export type BlogPost = {
  legacyPath?: string;
  uid: string;
  path: string;
  sourceUrl: string;
  title: string;
  excerpt: string;
  published: string;
  modified?: string;
  topic: BlogTopic;
  cover: { src: string; alt: string; width?: number; height?: number } | null;
  card?: { src: string; width: number; height: number };
  tags?: string[];
  body: BlogBlock[];
  products?: BlogProductRef[];
  recipe?: { yield: string; prepTime: string; steps: string[] };
  faq?: { q: string; a: string }[];
  bodyText: string;
  readingMinutes: number;
  sourceStatus: number;
  sourceRobots: string;
  sourceTextHash: string;
  seo: {
    title: string;
    description: string;
    canonical: string;
    openGraphTitle: string;
    openGraphDescription: string;
    openGraphImage: string;
  };
};

// Recipe articles live on /recipes now: they leave the blog, its listings and
// the sitemap, and their URLs answer with a 301 (see blog-recipe-redirects.json).
const RECIPE_REDIRECTS = new Map(blogRecipeRedirects.map(({ source, destination }) => [source, destination]));

export function blogRecipeRedirect(path: string) {
  return RECIPE_REDIRECTS.get(path);
}

// Article bodies are brand-cased where they render. Titles, excerpts and the
// meta that search results show are normalised once here, so a post written by
// the publishing pipeline cannot shout the brand on a card or in Google.
const posts = (blogContent.posts as BlogPost[]).filter((post) => !RECIPE_REDIRECTS.has(blogPublicPath(post.path))).map((post) => {
  const path = blogPublicPath(post.path);
  return {
    ...post,
    legacyPath: post.path,
    path,
    title: blogBrandCase(post.title),
    excerpt: blogBrandCase(post.excerpt ?? ""),
    seo: {
      ...post.seo,
      title: blogBrandCase(seoTitle(post.seo?.title || post.title)),
      description: blogBrandCase(seoDescription(post.seo?.description || post.excerpt || "")),
      canonical: withPublicCanonical(post.seo?.canonical, path, "https://thebasebev.com"),
    },
  };
});

export const BLOG_POSTS: readonly BlogPost[] = posts;

const POST_BY_PATH = new Map(posts.map((post) => [post.path, post]));
const POST_BY_UID = new Map(posts.map((post) => [post.uid, post]));
const PRODUCTION_ORIGIN = "https://thebasebev.com";

export const BLOG_TOPICS: readonly BlogTopic[] = [
  ...new Map(posts.map((post) => [post.topic.id, post.topic])).values(),
];

function normalizePath(value: string) {
  try {
    const url = new URL(value, PRODUCTION_ORIGIN);
    const normalized = url.pathname.replace(/\/+$/, "");
    return normalized || "/";
  } catch {
    const normalized = value.split(/[?#]/, 1)[0].replace(/\/+$/, "");
    return normalized || "/";
  }
}

export function findBlogPostByPath(value: string) {
  return POST_BY_PATH.get(normalizePath(value));
}

export function resolveBlogPath(value: string) {
  const normalized = normalizePath(value);
  if (POST_BY_PATH.has(normalized)) return normalized;
  const uid = /^\/(?:ae\/)?tpost\/([a-z0-9]+)-/i.exec(normalized)?.[1];
  const found = uid ? POST_BY_UID.get(uid)?.path : undefined;
  return found ?? blogRecipeRedirect(blogPublicPath(normalized.replace(/^\/ae(?=\/)/, "")));
}

export function resolveBlogHref(link: string) {
  const href = link.replace(/^https?:\/\/(?:www\.)?thebasebev\.com(?=\/)/i, "");
  if (!href.startsWith("/tpost/") && !href.startsWith("/ae/tpost/")) return link;
  return resolveBlogPath(href) ?? "/resources/blog";
}

// Related posts: the same cluster first (shared recipe kinds such as matcha or
// chocolate), then the same topic, then the newest.
export function getRelatedBlogPosts(post: BlogPost, limit = 3) {
  if (limit <= 0) return [];
  const kinds = new Set(recipeKinds(post));
  const score = (candidate: BlogPost) =>
    recipeKinds(candidate).filter((kind) => kinds.has(kind)).length * 2 + (candidate.topic.id === post.topic.id ? 1 : 0);
  return posts
    .filter((candidate) => candidate.uid !== post.uid)
    .map((candidate, order) => ({ candidate, order, value: score(candidate) }))
    .sort((a, b) => b.value - a.value || a.order - b.order)
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}

// Drinks fill the first pages, business articles the pages after them, so every
// article stays reachable through a plain numbered URL.
const pagesOf = (section: BlogSection) => Math.ceil(posts.filter((post) => blogLook(post).section === section).length / BLOG_PAGE_SIZE);
export const BLOG_BUSINESS_PAGE = Math.max(1, pagesOf("drinks")) + 1;
export const BLOG_PAGE_COUNT = Math.max(1, pagesOf("drinks")) + pagesOf("business");


export function blogPageFromPath(route: string) {
  if (route === "/resources/blog") return 1;
  const page = Number(/^\/resources\/blog\/page\/(\d+)$/.exec(route)?.[1]);
  return Number.isInteger(page) && page >= 2 && page <= BLOG_PAGE_COUNT ? page : null;
}

// A recipe post is tagged "recipe". Until older posts are re-tagged, product
// posts without tags count as recipes, because they are built around recipes.
export function isRecipePost(post: BlogPost) {
  return post.tags?.length ? post.tags.includes("recipe") : post.topic.id === "product";
}

const KIND_WORDS: Readonly<Record<string, RegExp>> = {
  hot: /\bhot\b|winter|warm|steam/i,
  iced: /\biced?\b|cold|frappe|shake|mojito|mocktail|granita/i,
  matcha: /matcha|hojicha|ube|butterfly pea/i,
  chocolate: /chocolate|cocoa|mocha/i,
  tea: /\btea\b|chai|karak|hojicha/i,
  toppings: /topping|foam|cream|cloud/i,
};

export function recipeKinds(post: BlogPost) {
  const text = `${post.title} ${post.excerpt}`;
  return Object.keys(KIND_WORDS).filter((kind) => post.tags?.includes(kind) || (!post.tags?.length && KIND_WORDS[kind].test(text)));
}

// What the blog list needs on the client: no bodies, a short search text.
export type BlogCard = Pick<BlogPost, "uid" | "path" | "title" | "excerpt" | "published" | "topic" | "readingMinutes"> & {
  section: BlogSection;
  label: string;
  art: BlogArt | null;
  kinds: string[];
  searchText: string;
};

export const BLOG_CARDS: readonly BlogCard[] = posts.map((post) => ({
  uid: post.uid,
  path: post.path,
  title: post.title,
  excerpt: post.excerpt,
  published: post.published,
  topic: post.topic,
  readingMinutes: post.readingMinutes,
  ...blogLook(post),
  kinds: recipeKinds(post),
  searchText: [post.title, post.excerpt, post.topic.label, post.bodyText.slice(0, 600)].join(" ").toLocaleLowerCase("en"),
}));
