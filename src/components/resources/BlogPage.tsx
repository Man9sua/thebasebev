"use client";

import { blogBrandCase as brandCase } from "@/lib/brand";
import Image from "next/image";
import { PublicLink as Link } from "@/components/site/PublicLink";
import { SiteLink } from "@/components/site/SiteLink";
import { Fragment, useMemo, useState, type MouseEvent } from "react";
import { BLOG_PAGE_SIZE, BLOG_POSTS, BLOG_TOPICS, blogPagePath, isRecipePost, recipeKinds, type BlogPost } from "@/data/blog";
import styles from "./BlogPage.module.css";

const RECIPE_KINDS = ["hot", "iced", "matcha", "chocolate", "tea", "toppings"] as const;
type RecipeKind = (typeof RECIPE_KINDS)[number];
const CTA_EVERY = 6;
// Short labels keep search and categories on one row.
const SHORT_TOPICS: Readonly<Record<string, string>> = {
  product: "Product",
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

function PostCard({ post, eager }: { post: BlogPost; eager: boolean }) {
  const art = post.card ?? post.cover;
  return (
    <Link className={styles.post} href={post.path} prefetch={false} data-blog-post data-blog-uid={post.uid}>
      <span className={styles.art}>
        {art && (
          <Image
            src={art.src}
            alt={post.cover?.alt ?? ""}
            width={art.width ?? 600}
            height={art.height ?? 750}
            sizes="(max-width: 47.9375rem) 92vw, (max-width: 74.9375rem) 44vw, 22rem"
            loading={eager ? "eager" : "lazy"}
            fetchPriority={eager ? "high" : undefined}
          />
        )}
      </span>
      <span className={styles.postBody}>
        <span className={styles.postMeta}>
          <span>{isRecipePost(post) ? "Recipes" : post.topic.label}</span>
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

export function BlogPage({ page = 1 }: { page?: number }) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<string>("all");
  const [kind, setKind] = useState<RecipeKind | null>(null);
  const [lastPage, setLastPage] = useState(page);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("en");
    return BLOG_POSTS.filter((post) => {
      if (topic === "recipes") {
        if (!isRecipePost(post)) return false;
        if (kind && !recipeKinds(post).includes(kind)) return false;
      } else if (topic !== "all" && post.topic.id !== topic) {
        return false;
      }
      if (!normalizedQuery) return true;
      return [post.title, post.excerpt, post.topic.label, post.bodyText].join(" ").toLocaleLowerCase("en").includes(normalizedQuery);
    });
  }, [query, topic, kind]);

  const isFiltered = Boolean(query.trim()) || topic !== "all";
  const totalPages = Math.max(1, Math.ceil(filtered.length / BLOG_PAGE_SIZE));
  // Unfiltered, each URL shows its own page of 12; "Load more" appends the next one.
  const firstPage = isFiltered ? 1 : page;
  const shown = filtered.slice((firstPage - 1) * BLOG_PAGE_SIZE, lastPage * BLOG_PAGE_SIZE);
  const hasMore = lastPage < totalPages;

  function choose(next: string) {
    setTopic(next);
    setKind(null);
    setLastPage(1);
  }

  function loadMore(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    const next = lastPage + 1;
    setLastPage(next);
    if (!isFiltered) window.history.pushState(null, "", event.currentTarget.href);
  }

  return (
    <main className={styles.page} data-blog-page>
      <section className={styles.hero} aria-labelledby="blog-title">
        <h1 id="blog-title">Blog</h1>
        <p>Recipes and supply notes for cafés.</p>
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
                setQuery(event.target.value);
                setLastPage(1);
              }}
              placeholder="Search articles"
            />
          </label>

          <div className={styles.filterGroup} role="group" aria-label="Article topics">
            {[{ id: "all", label: "All" }, { id: "recipes", label: "Recipes" }, ...BLOG_TOPICS.map((t) => ({ id: t.id, label: SHORT_TOPICS[t.id] ?? t.label }))].map((option) => (
              <button
                key={option.id}
                type="button"
                className={topic === option.id ? styles.filterActive : styles.filter}
                onClick={() => choose(option.id)}
                aria-pressed={topic === option.id}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {topic === "recipes" && (
          <div className={styles.subFilters} role="group" aria-label="Recipe type">
            {RECIPE_KINDS.map((option) => (
              <button
                key={option}
                type="button"
                className={kind === option ? styles.subActive : styles.sub}
                onClick={() => {
                  setKind(kind === option ? null : option);
                  setLastPage(1);
                }}
                aria-pressed={kind === option}
              >
                {option}
              </button>
            ))}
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
                choose("all");
              }}
            >
              Clear filters
            </button>
          </div>
        )}

        {shown.length > 0 && (
          <div className={styles.grid} data-blog-grid>
            {shown.map((post, index) => (
              <Fragment key={post.uid}>
                {index > 0 && index % CTA_EVERY === 0 && <SamplesBand />}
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
          {!isFiltered && firstPage > 1 && (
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
      </section>
    </main>
  );
}
