import { blogBrandCase as brandCase } from "@/lib/brand";
import { RECIPE_LINES } from "@/lib/recipes";
import { publicUrl, SITE_ORIGIN } from "@/lib/site-paths";
import { jsonLd, ORGANIZATION_ID, faqPage } from "@/lib/structured-data";
import Image from "next/image";
import { PublicLink as Link } from "@/components/site/PublicLink";
import { Fragment } from "react";
import { resolveBlogHref, type BlogBlock, type BlogInline, type BlogPost } from "@/data/blog";
import { blogLook } from "@/data/blog-look";
import { blogProductCard } from "@/data/blog-products";
import { LEGACY_BLOG_PRODUCTS } from "@/data/blog-legacy-products";
import { articleProduct, articleTerm, catalogueLinks } from "@/data/reading-links";
import { BlogArt } from "./BlogArt";
import { BlogProductCard } from "./BlogProductCard";
import { BlogShare, BlogStickySamples } from "./BlogArticleClient";
import { whatsAppHref } from "./blog-contact";
import type { BlogProductCardData } from "./BlogProductCard";
import styles from "./BlogArticlePage.module.css";
import { Calendar, ChevronLeft, Eye, Tag } from "@/components/site/Icons";
import { FaqAccordion } from "@/components/site/FaqAccordion";
import { SITE_FACTS } from "@/content/site-facts";
import { BLOG_AUTHOR } from "@/data/blog-author";


// Old posts sometimes link with the bare address as the text ("/contacts").
const LINK_WORDS: Readonly<Record<string, string>> = {
  "/contacts": "request free samples",
  "/shop": "our shop",
};

function displayDate(value: string) {
  const [year, month, day] = value.split("-");
  return new Date(Number(year), Number(month) - 1, Number(day)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function linkText(part: Extract<BlogInline, { type: "link" }>) {
  return part.text.startsWith("/") && part.text === part.href ? LINK_WORDS[part.href] ?? part.text : part.text;
}

function Inline({ content }: { content: BlogInline[] }) {
  return content.map((part, index) => {
    const key = `${part.type}-${index}`;
    let node = <>{brandCase(part.text)}</>;

    if (part.type === "link") {
      const href = resolveBlogHref(part.href);
      const text = brandCase(linkText(part));
      node = href.startsWith("/") ? (
        <Link href={href} prefetch={false}>
          {text}
        </Link>
      ) : (
        <a href={href} rel="noreferrer noopener">
          {text}
        </a>
      );
    }

    if (part.strong) node = <strong>{node}</strong>;
    if (part.em) node = <em>{node}</em>;

    return <Fragment key={key}>{node}</Fragment>;
  });
}

function RecipeCard({ block }: { block: Extract<BlogBlock, { type: "recipe" }> }) {
  return (
    <section className={styles.recipe} aria-label={`${block.title} recipe`}>
      {block.sections.map((section, sectionIndex) => (
        <div key={sectionIndex} className={styles.recipeSection}>
          <h2 className={sectionIndex === 0 ? styles.recipeTitle : styles.recipeSubtitle}>{brandCase(section.title)}</h2>
          <table className={styles.recipeTable}>
            <tbody>
              {section.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  <th scope="row">{brandCase(row.name)}</th>
                  <td>{row.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </section>
  );
}

// Some old articles start at level 3. A page goes from H1 to H2, so the whole article moves up one level.
function fromSecondLevel(body: readonly BlogBlock[]): BlogBlock[] {
  const levels = body.flatMap((block) => (block.type === "heading" ? [block.level] : []));
  const shift = levels.length ? Math.max(0, levels[0]! - 2) : 0;
  return body.map((block) => (block.type === "heading" && shift ? { ...block, level: Math.max(2, block.level - shift) as typeof block.level } : block));
}

function Block({ block }: { block: BlogBlock }) {
  switch (block.type) {
    case "heading": {
      const Tag = (block.level === 2 ? "h2" : block.level === 3 ? "h3" : "h4") as "h2" | "h3" | "h4";
      return (
        <Tag className={styles.heading} data-level={block.level}>
          <Inline content={block.content} />
        </Tag>
      );
    }

    case "recipe":
      return <RecipeCard block={block} />;

    case "table":
      return (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>{block.head.map((cell, index) => <th key={index} scope="col"><Inline content={cell} /></th>)}</tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>{row.map((cell, index) => (index === 0
                  ? <th key={index} scope="row"><Inline content={cell} /></th>
                  : <td key={index}><Inline content={cell} /></td>))}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case "list":
      return block.ordered ? (
        <ol className={styles.steps}>
          {block.items.map((item, itemIndex) => (
            <li key={itemIndex}>
              <Inline content={item} />
            </li>
          ))}
        </ol>
      ) : (
        <ul className={styles.list}>
          {block.items.map((item, itemIndex) => (
            <li key={itemIndex}>
              <Inline content={item} />
            </li>
          ))}
        </ul>
      );

    case "image":
      return (
        <figure className={styles.figure}>
          <Image
            src={block.src}
            alt={block.alt}
            width={block.width ?? 1200}
            height={block.height ?? 1500}
            sizes="(max-width: 47.9375rem) 92vw, 38rem"
            loading="lazy"
          />
        </figure>
      );

    case "video":
      return (
        <figure className={styles.video}>
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${block.id}`}
            title="Video"
            loading="lazy"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </figure>
      );

    default:
      return (
        <p className={styles.paragraph}>
          <Inline content={block.content} />
        </p>
      );
  }
}

function articleSchemas(post: BlogPost) {
  const url = publicUrl(post.seo.canonical || `${SITE_ORIGIN}${post.path}`);
  const image = post.cover ? `${SITE_ORIGIN}${post.cover.src}` : undefined;
  const author = { "@type": "Organization", name: BLOG_AUTHOR.name, description: BLOG_AUTHOR.about, url: publicUrl(`${SITE_ORIGIN}/rnd`), parentOrganization: { "@id": ORGANIZATION_ID } };
  const blocks = [
    jsonLd({
      "@type": "BlogPosting",
      headline: post.title,
      description: post.seo.description || post.excerpt,
      url,
      mainEntityOfPage: url,
      ...(image && { image }),
      datePublished: post.published,
      dateModified: post.modified ?? post.published,
      author,
      publisher: { "@id": ORGANIZATION_ID },
    }),
  ];

  const recipes = post.body.filter((block): block is Extract<BlogBlock, { type: "recipe" }> => block.type === "recipe");
  if (post.recipe && recipes.length) {
    blocks.push(
      jsonLd({
        "@type": "Recipe",
        name: recipes[0].title,
        description: post.seo.description || post.excerpt,
        ...(image && { image: [image] }),
        author,
        datePublished: post.published,
        recipeCategory: "Drink",
        recipeYield: post.recipe.yield,
        prepTime: post.recipe.prepTime,
        totalTime: post.recipe.prepTime,
        recipeIngredient: recipes[0].sections.flatMap((section, index) =>
          section.rows.map((row) => `${index ? `${section.title}: ` : ""}${row.name} ${row.amount}`),
        ),
        recipeInstructions: post.recipe.steps.map((text) => ({ "@type": "HowToStep", text })),
      }),
    );
  }

  if (post.faq?.length) blocks.push(faqPage(post.faq));
  return blocks;
}

type RecipeBlock = Extract<BlogBlock, { type: "recipe" }>;

// Each product card belongs to the first recipe that uses it (by name), or to the first recipe.
function recipeFor(product: BlogProductCardData, recipes: { block: RecipeBlock; index: number }[]) {
  const words = [product.flavor, product.name.replace(/ (Powder|Premix|Base|Topping|Cold Foam)$/i, "")].map((word) => word.toLowerCase());
  const match = recipes.find(({ block }) =>
    block.sections.some((section) => section.rows.some((row) => words.some((word) => row.name.toLowerCase().includes(word)))),
  );
  return (match ?? recipes[0])?.index ?? -1;
}

// The old closing line ("Request free samples at /contacts ...") is replaced by the help block.
function isClosingCta(block: BlogBlock | undefined) {
  if (!block || block.type !== "paragraph") return false;
  const text = block.content.map((part) => ("href" in part ? `${part.text} ${part.href}` : part.text)).join(" ");
  return /\/contacts|showroom/i.test(text) && /sample|showroom|taste/i.test(text);
}

function HelpBlock({ title }: { title: string }) {
  return (
    <section className={styles.help} aria-labelledby="menu-help-title">
      <div>
        <h2 id="menu-help-title">Need help with your menu?</h2>
        <p>We develop drinks for cafés and chains. Taste them at our Al Quoz showroom, {SITE_FACTS.showroom.hoursSentence}.</p>
      </div>
      <div className={styles.helpActions}>
        <a className={styles.helpPrimary} href={whatsAppHref(`Hi, I read your article ${title} and need help with our drinks menu`)} target="_blank" rel="noreferrer noopener">
          Ask on WhatsApp
        </a>
        <Link className={styles.helpSecondary} href={`/contacts?topic=${encodeURIComponent(title)}`} prefetch={false}>
          Contact us
        </Link>
      </div>
    </section>
  );
}

export function BlogArticlePage({ post, relatedPosts }: { post: BlogPost; relatedPosts: BlogPost[] }) {
  const look = blogLook(post);
  const url = publicUrl(post.seo.canonical || `${SITE_ORIGIN}${post.path}`);
  const productRefs = post.products?.length ? post.products : LEGACY_BLOG_PRODUCTS[post.uid] ?? [];
  const products = productRefs.map(blogProductCard).filter((card) => card !== null);
  const fullBody = fromSecondLevel(isClosingCta(post.body.at(-1)) ? post.body.slice(0, -1) : post.body);
  // The FAQ part of the body is shown as the site-wide accordion instead of plain headings.
  const faqAt = post.faq?.length ? fullBody.findIndex(block => block.type === "heading" && block.level === 2
    && /^(faq|frequently asked questions)$/i.test(block.content.map(part => part.text).join("").trim())) : -1;
  const faqEnd = faqAt < 0 ? -1 : fullBody.findIndex((block, index) => index > faqAt && block.type === "heading" && block.level <= 2);
  const body = faqAt < 0 ? fullBody : [...fullBody.slice(0, faqAt), ...(faqEnd < 0 ? [] : fullBody.slice(faqEnd))];
  const recipes = body.flatMap((block, index) => (block.type === "recipe" ? [{ block, index }] : []));
  // Recipe posts stay in the blog; they link to the matching line in the Recipes section.
  const powder = articleProduct(post.title);
  const term = articleTerm(post.title);
  const recipeLines = RECIPE_LINES.filter((line) => productRefs.some((ref) => ref.slug === line.slug));
  // An article about supply, rules or costs names no product. It still leads to the catalogue.
  const catalogue = !powder && recipeLines.length === 0 && products.length === 0 ? catalogueLinks(post.path) : [];

  // Mobile: cards sit after the recipe that uses them (after its method steps when they follow).
  // An article without a recipe card shows them after its first method list, or after the intro.
  const firstSteps = body.findIndex((block) => block.type === "list" && block.ordered);
  const fallbackAt = firstSteps >= 0 ? firstSteps : 0;
  const inlineAfter = new Map<number, BlogProductCardData[]>();
  for (const product of products) {
    const at = recipeFor(product, recipes);
    if (at < 0) {
      inlineAfter.set(fallbackAt, [...(inlineAfter.get(fallbackAt) ?? []), product]);
      continue;
    }
    const steps = body.findIndex((block, index) => index > at && index <= at + 2 && block.type === "list" && block.ordered);
    const after = steps > 0 ? steps : at;
    inlineAfter.set(after, [...(inlineAfter.get(after) ?? []), product]);
  }

  return (
    <main id="main" className={styles.page} data-blog-article>
      {articleSchemas(post).map((block, index) => (
        <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: block }} />
      ))}

      <article className={styles.article}>
        <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
          <Link href="/" prefetch={false}>Home</Link>
          <span aria-hidden="true">›</span>
          <Link href="/resources/blog" prefetch={false}>Blog</Link>
          <span aria-hidden="true">›</span>
          <span aria-current="page">{post.title}</span>
        </nav>

        <header className={styles.header}>
          <div className={styles.meta}>
            <span className={styles.metaItem}><Tag size={16} aria-hidden="true" />{post.topic.label}</span>
            <span className={styles.metaItem}><Calendar size={16} aria-hidden="true" /><time dateTime={post.published}>{displayDate(post.published)}</time></span>
            <span className={`${styles.metaItem} ${styles.readTime}`}><Eye size={16} aria-hidden="true" />{post.readingMinutes} min read</span>
          </div>
          <h1>{post.title}</h1>
        </header>

        <div className={styles.layout} data-has-products={products.length > 0}>
          <div className={styles.main}>
            {look.art && (
              <div className={look.art.kind === "drink" ? styles.coverDrink : styles.cover}>
                <BlogArt art={look.art} eager sizes="(max-width: 47.9375rem) 92vw, 40rem" />
              </div>
            )}
            <div className={styles.body} data-blog-article-body>
              {body.map((block, index) => (
                <Fragment key={`${post.uid}-${index}`}>
                  <Block block={block} />
                  {inlineAfter.get(index)?.map((product) => (
                    <div key={`${product.slug}/${product.flavor}`} className={styles.inlineProduct}>
                      <BlogProductCard product={product} article={post.title} />
                    </div>
                  ))}
                </Fragment>
              ))}
            </div>
            {catalogue.length > 0 && (
              <p className={styles.recipeLinks}>
                <span>From our factory in the UAE:</span>
                {catalogue.map((line) => <Link key={line.href} href={line.href} prefetch={false}>{line.label}</Link>)}
              </p>
            )}
            {(recipeLines.length > 0 || powder || term) && (
              <p className={styles.recipeLinks}>
                {term && <Link href={term.href} prefetch={false}>{term.label}</Link>}
                {powder && <Link href={powder.href} prefetch={false}>{powder.label}</Link>}
                {recipeLines.map((line) => <Link key={line.slug} href={line.path} prefetch={false}>More {line.name} drink recipes</Link>)}
              </p>
            )}
            {faqAt >= 0 && <FaqAccordion id="article-faq" title="FAQ" items={post.faq!} schema={false} className={styles.faqBlock} />}
            <HelpBlock title={post.title} />
            <div className={styles.shareEnd}><BlogShare url={url} title={post.title} /></div>
          </div>

          {products.length > 0 && (
            <aside className={styles.aside} aria-label="Products in this article">
              <div className={styles.asideInner}>
                {products.map((product) => (
                  <BlogProductCard key={`${product.slug}/${product.flavor}`} product={product} article={post.title} />
                ))}
              </div>
            </aside>
          )}
        </div>

        <footer className={styles.articleFooter}>
          {relatedPosts.length > 0 && (
            <section className={styles.related} aria-labelledby="related-articles-title">
              <h2 id="related-articles-title" className={styles.relatedHeading}>Related articles</h2>
              <div className={styles.relatedGrid}>
                {relatedPosts.map((related) => {
                  const { section, label, art } = blogLook(related);
                  return (
                    <Link key={related.uid} className={styles.relatedLink} href={related.path} prefetch={false}>
                      {art && section === "drinks" && (
                        <span className={styles.relatedArt}>
                          <BlogArt art={art} sizes="(max-width: 47.9375rem) 92vw, 20rem" />
                        </span>
                      )}
                      <span className={styles.relatedCopy}>
                        <span className={styles.relatedTopic}>{label}</span>
                        <span className={styles.relatedTitle}>{related.title}</span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          <Link className={styles.bottomBackLink} href="/resources/blog">
            <ChevronLeft className="ds-chevron" />
            All articles
          </Link>
        </footer>
      </article>
      {products[0] && <BlogStickySamples href={products[0].route} label={`Buy ${products[0].name}`} />}
    </main>
  );
}
