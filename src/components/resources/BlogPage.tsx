"use client";

import { blogBrandCase as brandCase } from "@/lib/brand";
import { PublicLink as Link } from "@/components/site/PublicLink";
import { SiteLink } from "@/components/site/SiteLink";
import { Fragment, useMemo, useState, type MouseEvent } from "react";
import type { BlogCard, BlogTopic } from "@/data/blog";
import type { BlogSection } from "@/data/blog-look";
import { BlogArt } from "./BlogArt";
import { BLOG_PAGE_SIZE, blogPagePath } from "@/lib/blog-paging";
import styles from "./BlogPage.module.css";

const RECIPE_KINDS = ["hot", "iced", "matcha", "chocolate", "tea", "toppings"] as const;
type RecipeKind = (typeof RECIPE_KINDS)[number];
// Whole rows: 2 of 4 drink cards, 2 of 3 text cards.
// A read short enough for a break between two orders.
const QUICK_MINUTES = 3;
const CTA_EVERY: Readonly<Record<BlogSection, number>> = { drinks: 8, business: 6 };
// Short labels keep search and categories on one row.
const SHORT_TOPICS: Readonly<Record<string, string>> = {
  supply: "Supply",
  economics: "Menu economics",
  operations: "Operations",
  compliance: "Compliance",
};

function displayDate(value: string) {
  const [year, month, day] = value.split("-");
  return new Date(Number(year), Number(month) - 1, Number(day)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function PostCard({ post, eager }: { post: BlogCard; eager: boolean }) {
  // Business articles are text cards; their old stock photos stay inside the article.
  const art = post.section === "drinks" ? post.art : null;
  return (
    <Link className={styles.post} href={post.path} prefetch={false} data-blog-post data-blog-uid={post.uid} data-blog-section={post.section}>
      {art && (
        <span className={styles.art}>
          <BlogArt art={art} eager={eager} sizes="(max-width: 47.9375rem) 30vw, (max-width: 74.9375rem) 30vw, 16rem" />
        </span>
      )}
      <span className={styles.postBody}>
        <span className={styles.postMeta}>
          <span>{post.label}</span>
          <time dateTime={post.published}>{displayDate(post.published)}</time>
        </span>
        <h2>{post.title}</h2>
        <span className={styles.excerpt}>{brandCase(post.excerpt)}</span>
        <span className={styles.readTime}>{post.readingMinutes} min read</span>
      </span>
    </Link>
  );
}

function SamplesBand() {
  return (
    <aside className={styles.band} aria-label="Free samples">
      <p>
        <strong>Free samples for cafés</strong>
        <span>Taste our bases with your own milk and espresso before you order.</span>
      </p>
      <Link href="/contacts" prefetch={false} className={styles.bandButton}>
        Request samples
      </Link>
    </aside>
  );
}

const SECTIONS: readonly { id: BlogSection; label: string }[] = [
  { id: "drinks", label: "Drinks" },
  { id: "business", label: "Business" },
];

export function BlogPage({ page = 1, businessPage, posts, topics }: { page?: number; businessPage: number; posts: readonly BlogCard[]; topics: readonly BlogTopic[] }) {
  const startOf = (id: BlogSection) => (id === "business" ? businessPage : 1);
  const [query, setQuery] = useState("");
  const section: BlogSection = page >= businessPage ? "business" : "drinks";
  const [filter, setFilter] = useState<string | null>(null);
  const [quick, setQuick] = useState(false);
  const [firstPage, setFirstPage] = useState(page);
  const [lastPage, setLastPage] = useState(page);

  const search = query.trim().toLocaleLowerCase("en");
  const filtered = useMemo(() => posts.filter((post) => {
    // Search looks through the whole blog, whichever tab is open.
    if (search) return post.searchText.includes(search);
    if (post.section !== section) return false;
    if (quick && post.readingMinutes > QUICK_MINUTES) return false;
    if (!filter) return true;
    return section === "drinks" ? post.kinds.includes(filter as RecipeKind) : post.topic.id === filter;
  }), [posts, search, section, filter, quick]);

  const isFiltered = Boolean(search || filter || quick);
  // Unfiltered, each URL shows its own page of 12; "Load more" appends the next one.
  const offset = isFiltered ? 1 : startOf(section);
  const from = isFiltered ? 1 : firstPage;
  const shown = filtered.slice((from - offset) * BLOG_PAGE_SIZE, (lastPage - offset + 1) * BLOG_PAGE_SIZE);
  const hasMore = (lastPage - offset + 1) * BLOG_PAGE_SIZE < filtered.length;
  // Every page of the section, one click from any other. "Load more" alone put
  // the oldest articles ten clicks from the home page.
  const sectionPages = isFiltered ? 0 : Math.ceil(filtered.length / BLOG_PAGE_SIZE);
  const options = section === "drinks"
    ? RECIPE_KINDS.map((id) => ({ id: id as string, label: id as string }))
    : topics.filter((topic) => SHORT_TOPICS[topic.id]).map((topic) => ({ id: topic.id, label: SHORT_TOPICS[topic.id] }));

  function choose(nextFilter: string | null, nextQuick = quick) {
    const start = nextFilter || nextQuick ? 1 : startOf(section);
    setFilter(nextFilter);
    setQuick(nextQuick);
    setFirstPage(start);
    setLastPage(start);
  }

  function loadMore(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    setLastPage(lastPage + 1);
    if (!isFiltered) window.history.pushState(null, "", event.currentTarget.href);
  }

  return (
    <main id="main" className={styles.page} data-blog-page>
      <section className={styles.hero} aria-labelledby="blog-title">
        <h1 id="blog-title">Blog for café owners and baristas</h1>
        <p>Drink recipes and supply notes for cafés.</p>
      </section>

      <section className={styles.content} aria-label="Blog articles">
        <div className={styles.controls}>
          <label className={styles.search}>
            <span className="tbb-visually-hidden">Search articles</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="6.75" />
              <path d="m15.5 15.5 5 5" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(event) => {
                const next = event.target.value;
                setQuery(next);
                const start = next.trim() || filter || quick ? 1 : startOf(section);
                setFirstPage(start);
                setLastPage(start);
              }}
              placeholder="Search articles"
            />
          </label>

          <nav className={styles.filterGroup} aria-label="Blog sections">
            {SECTIONS.map((option) => {
              const active = !search && section === option.id;
              return (
                <SiteLink
                  key={option.id}
                  href={blogPagePath(startOf(option.id))}
                  className={active ? styles.filterActive : styles.filter}
                  aria-current={active ? "true" : undefined}
                >
                  {option.label}
                </SiteLink>
              );
            })}
          </nav>
        </div>

        {!search && (
          <div className={styles.subFilters} role="group" aria-label={section === "drinks" ? "Drink type" : "Article topic"}>
            {options.map((option) => (
              <button
                key={option.id}
                type="button"
                className={filter === option.id ? styles.subActive : styles.sub}
                onClick={() => choose(filter === option.id ? null : option.id)}
                aria-pressed={filter === option.id}
              >
                {option.label}
              </button>
            ))}
            <button type="button" className={quick ? styles.subActive : styles.sub} onClick={() => choose(filter, !quick)} aria-pressed={quick}>
              {QUICK_MINUTES} min reads
            </button>
          </div>
        )}

        {isFiltered && (
          <div className={styles.resultBar} aria-live="polite">
            <span>
              {filtered.length} {filtered.length === 1 ? "article" : "articles"}
            </span>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                choose(null, false);
              }}
            >
              Clear filters
            </button>
          </div>
        )}

        {shown.length > 0 && (
          <div className={styles.grid} data-blog-grid data-text-only={shown.every((post) => post.section === "business")}>
            {shown.map((post, index) => (
              <Fragment key={post.uid}>
                {index > 0 && index % CTA_EVERY[section] === 0 && <SamplesBand />}
                <PostCard post={post} eager={index < 4} />
              </Fragment>
            ))}
          </div>
        )}

        {filtered.length === 0 && (
          <div className={styles.empty}>
            <strong>No matching articles</strong>
            <p>Try another word or topic.</p>
          </div>
        )}

        <nav className={styles.pager} aria-label="Blog pages">
          {!isFiltered && firstPage > startOf(section) && (
            <Link href={blogPagePath(firstPage - 1)} prefetch={false} className={styles.pagerBack}>
              Newer articles
            </Link>
          )}
          {hasMore && (
            <SiteLink href={isFiltered ? "#" : blogPagePath(lastPage + 1)} className={styles.loadMore} onClick={loadMore}>
              Load more
            </SiteLink>
          )}
        </nav>
        {sectionPages > 1 && (
          <nav aria-label="All blog pages">
            <ol className={styles.pageList}>
              {Array.from({ length: sectionPages }, (_, index) => {
                const target = offset + index;
                const current = target >= firstPage && target <= lastPage;
                return (
                  <li key={target}>
                    <Link href={blogPagePath(target)} prefetch={false} className={styles.pageLink} aria-label={`Page ${index + 1}`} aria-current={current ? "page" : undefined}>{index + 1}</Link>
                  </li>
                );
              })}
            </ol>
          </nav>
        )}
      </section>
    </main>
  );
}
