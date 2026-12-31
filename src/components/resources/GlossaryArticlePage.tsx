import { ArrowUpRight, ChevronLeft } from "@/components/site/Icons";
import { brandCase } from "@/lib/brand";
import { publicUrl, SITE_ORIGIN } from "@/lib/site-paths";
import { PublicLink as Link } from "@/components/site/PublicLink";
import { Fragment } from "react";
import {
  categoryLabel,
  glossaryReference,
  resolveGlossaryHref,
  type GlossaryEntry,
  type GlossaryInline,
} from "@/data/glossary";
import { BLOG_AUTHOR } from "@/data/blog-author";
import { GLOSSARY_EXTRAS } from "@/data/glossary-extras";
import { GENERATED_GLOSSARY_EXTRAS } from "@/data/glossary-generated";
import { glossaryProduct } from "@/data/reading-links";
import { faqPage, jsonLd, ORGANIZATION_ID } from "@/lib/structured-data";
import styles from "./GlossaryArticlePage.module.css";

function displayDate(value: string) {
  const [year, month, day] = value.split("-");
  return `${day}.${month}.${year}`;
}

function GlossaryInlineContent({ content }: { content: GlossaryInline[] }) {
  return content.map((part, index) => {
    const separator = index < content.length - 1 ? " " : null;

    if (part.type === "link") {
      const href = resolveGlossaryHref(part.href);
      const key = `${href}-${index}`;
      return (
        <Fragment key={key}>
          {href.startsWith("/") ? (
            <Link href={href} prefetch={false}>
              {brandCase(part.text)}
            </Link>
          ) : (
            <a href={href}>{brandCase(part.text)}</a>
          )}
          {separator}
        </Fragment>
      );
    }

    return (
      <Fragment key={`${part.text}-${index}`}>
        {brandCase(part.text)}
        {separator}
      </Fragment>
    );
  });
}

/** A paragraph of the term. "Read more: X" and "Related terms: A, B" get links to the pages that exist. */
function inlineText(content: GlossaryInline[]): string {
  return content.map((node) => ("text" in node && typeof node.text === "string" ? node.text : "content" in node && Array.isArray(node.content) ? inlineText(node.content as GlossaryInline[]) : "")).join("");
}

function GlossaryParagraph({ content, term }: { content: GlossaryInline[]; term: string }) {
  const reference = content.length === 1 && content[0].type === "text" ? glossaryReference(content[0].text, term) : null;
  if (!reference) return <GlossaryInlineContent content={content} />;
  return (
    <>
      {reference.lead}:{" "}
      {reference.items.map((item, index) => (
        <Fragment key={item.text}>
          {index > 0 && ", "}
          {item.href ? <Link href={item.href} prefetch={false}>{brandCase(item.text)}</Link> : brandCase(item.text)}
        </Fragment>
      ))}
    </>
  );
}

// Ingredients lead to a tasting, bar technique to training, business terms to the pages for buyers.
const NEXT_STEPS: Record<GlossaryEntry["category"], readonly (readonly [href: string, label: string])[]> = {
  ingredients: [["/request-samples", "Get free samples for your café"]],
  tech: [
    ["/masterclasses", "Barista masterclasses on these drinks"],
    ["/request-samples", "Get free samples for your café"],
  ],
  business: [
    ["/for-coffee-shops", "Drink bases for coffee shops"],
    ["/for-chains", "Menu development for chains"],
    ["/resources/tools", "Drink cost calculator"],
  ],
};

type GlossaryArticlePageProps = {
  entry: GlossaryEntry;
  relatedEntries: GlossaryEntry[];
};

export function GlossaryArticlePage({ entry, relatedEntries }: GlossaryArticlePageProps) {
  const slug = entry.path.split("/").at(-1) ?? "";
  const generated = GENERATED_GLOSSARY_EXTRAS[slug];
  const extra = GLOSSARY_EXTRAS[slug] ?? generated;
  const product = glossaryProduct(entry.path) ?? generated?.product ?? null;
  // One way from a definition to the next step, by what the reader came for.
  const nextSteps = NEXT_STEPS[entry.category].filter(([href]) => href !== product?.href);

  const url = publicUrl(entry.seo.canonical);
  // Who wrote the definition and when: the lab of the factory, with the date of the term.
  const article = jsonLd({
    "@type": "Article",
    headline: entry.title,
    description: entry.seo.description || entry.excerpt,
    url,
    mainEntityOfPage: url,
    datePublished: entry.published,
    dateModified: entry.published,
    author: { "@type": "Organization", name: BLOG_AUTHOR.name, description: BLOG_AUTHOR.about, url: publicUrl(`${SITE_ORIGIN}/rnd`), parentOrganization: { "@id": ORGANIZATION_ID } },
    publisher: { "@id": ORGANIZATION_ID },
  });

  return (
    <main id="main" className={styles.page} data-glossary-article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: article }} />
      <article className={styles.article}>

        <Link className={styles.backLink} href="/resources/glossary">
          <ChevronLeft className="ds-chevron" />
          Back to Glossary
        </Link>

        <header className={styles.header}>
          <h1>{entry.title}</h1>
          <div className={styles.meta}>
            <span>{categoryLabel(entry.category)}</span>
            <time dateTime={entry.published}>
              {displayDate(entry.published)}
            </time>
          </div>
          {extra?.answer ? <p>{extra.answer}</p> : entry.excerpt && <p>{brandCase(entry.excerpt)}</p>}
        </header>

        <div className={styles.body} data-glossary-article-body>
          {entry.contentStatus === "empty-production-source" ? (
            <div className={styles.unavailable} role="note">
              <span className="tbb-label">Production source status</span>
              <p>This glossary entry does not currently include published article copy.</p>
            </div>
          ) : (
            // The first body paragraph often repeats the excerpt word for word; it is shown once.
            entry.body.filter((paragraph, index) => !(index === 0 && entry.excerpt && inlineText(paragraph.content).trim() === entry.excerpt.trim())).map((paragraph, index) => (
              <p key={`${entry.uid}-paragraph-${index}`}>
                <GlossaryParagraph content={paragraph.content} term={entry.title} />
              </p>
            ))
          )}
          {product && <p>From our factory in the UAE: <Link href={product.href} prefetch={false}>{product.label}</Link></p>}
          <ul className={styles.reads}>{nextSteps.map(([href, label]) => <li key={href}><Link href={href} prefetch={false}>{label}</Link></li>)}</ul>
          {extra && (
            <>
              <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqPage(extra.questions) }} />
              {extra.recipe ? (
                <>
                  <h2>{extra.recipe.heading}</h2>
                  <p>{extra.recipe.note}</p>
                  <div className={styles.recipe}>
                    <table>
                      <thead><tr><td />{extra.recipe.columns.map((name) => <th key={name} scope="col">{name}</th>)}</tr></thead>
                      <tbody>{extra.recipe.rows.map(([label, ...cells]) => <tr key={label}><th scope="row">{label}</th>{cells.map((cell, index) => <td key={index}>{cell}</td>)}</tr>)}</tbody>
                    </table>
                  </div>
                </>
              ) : <h2>Questions people ask</h2>}
              {extra.links && extra.links.length > 0 && <ul className={styles.reads}>{extra.links.map(([href, label]) => <li key={href}><Link href={href} prefetch={false}>{label}</Link></li>)}</ul>}
              {extra.questions.map(({ q, a }) => <Fragment key={q}><h3>{q}</h3><p>{a}</p></Fragment>)}
            </>
          )}
        </div>

        <footer className={styles.articleFooter}>
          {relatedEntries.length > 0 && (
            <section className={styles.related} aria-labelledby="related-terms-title">
              <div className={styles.relatedHeading}>
                <span className="tbb-label">Continue exploring</span>
                <h2 id="related-terms-title">Related terms</h2>
              </div>
              <div className={styles.relatedGrid}>
                {relatedEntries.map((related) => (
                  <Link
                    key={related.uid}
                    className={styles.relatedLink}
                    href={related.path}
                    prefetch={false}
                  >
                    <span>{related.title}</span>
                    <ArrowUpRight className="ds-chevron" />
                  </Link>
                ))}
              </div>
            </section>
          )}

          <Link className={styles.bottomBackLink} href="/resources/glossary">
            <ChevronLeft className="ds-chevron" />
            All glossary terms
          </Link>
        </footer>
      </article>
    </main>
  );
}
