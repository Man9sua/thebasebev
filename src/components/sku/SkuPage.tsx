import { SiteLink } from "@/components/site/SiteLink";
import { BLOG_POSTS } from "@/data/blog";
import { SITE_FACTS } from "@/content/site-facts";
import { formatShopMoney } from "@/lib/shop-payment";
import { skuPagesForLine, type SkuPage as SkuPageData } from "@/lib/sku-pages";
import { SkuBuyBox } from "./SkuBuyBox";
import styles from "./SkuPage.module.css";

export function SkuPage({ page }: { page: SkuPageData }) {
  const { line, sku } = page;
  const siblings = skuPagesForLine(line.line).filter((item) => item.path !== page.path);
  const recipes = BLOG_POSTS.filter((post) =>
    post.products?.some((ref) => ref.slug === line.line && ref.flavor.toLowerCase() === sku.flavour.toLowerCase()),
  ).slice(0, 3);
  const price = page.unitAmount === null ? null : formatShopMoney(page.unitAmount);
  const [hero, ...rest] = page.images;

  return (
    <main className={styles.page}>
      <nav className={styles.crumbs} aria-label="Breadcrumb">
        <SiteLink href="/">Home</SiteLink>
        <span aria-hidden="true">/</span>
        <SiteLink href="/shop">Shop</SiteLink>
        <span aria-hidden="true">/</span>
        <SiteLink href={line.route}>{line.name}</SiteLink>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{sku.flavour}</span>
      </nav>

      <section className={styles.top}>
        <div className={styles.gallery}>
          {hero && (
            // eslint-disable-next-line @next/next/no-img-element -- static export, images ship pre-sized
            <img
              className={styles.hero}
              src={hero.src}
              srcSet={hero.srcSet}
              sizes="(max-width: 52rem) 100vw, 34rem"
              alt={hero.alt}
              width={800}
              height={800}
              fetchPriority="high"
            />
          )}
          {rest.length > 0 && (
            <div className={styles.thumbs}>
              {rest.map((image) => (
                // eslint-disable-next-line @next/next/no-img-element -- static export, images ship pre-sized
                <img key={image.src} src={image.src} alt={image.alt} width={160} height={160} loading="lazy" />
              ))}
            </div>
          )}
        </div>

        <div className={styles.summary}>
          <p className={styles.eyebrow}>{line.name} · The Base</p>
          <h1 className={styles.title}>{page.name}</h1>
          <p className={styles.lead}>{line.description.join(" ")}</p>
          <SkuBuyBox
            line={line.line}
            flavour={sku.flavour}
            name={page.name}
            pack={page.pack}
            sku={sku.sku}
            price={price}
            path={page.path}
          />
        </div>
      </section>

      <section className={styles.facts} aria-label="Product details">
        <dl>
          {sku.sku && <div><dt>SKU</dt><dd>{sku.sku}</dd></div>}
          <div><dt>Pack</dt><dd>{page.pack}</dd></div>
          {line.dose && <div><dt>Dose per drink</dt><dd>{line.dose}</dd></div>}
          {line.servingsPerPack && <div><dt>Yield</dt><dd>{line.servingsPerPack.replace(/^1 Doypack =/i, "One pack makes").replace(/Cups$/, "cups")}</dd></div>}
          {line.servingSize && <div><dt>Cup size</dt><dd>{line.servingSize}</dd></div>}
          {line.shelfLife && <div><dt>Shelf life</dt><dd>{line.shelfLife}</dd></div>}
          <div><dt>Made in</dt><dd>{SITE_FACTS.factory}</dd></div>
          <div><dt>Certificates</dt><dd>{SITE_FACTS.certificates.join(", ")}</dd></div>
        </dl>
      </section>

      {line.prep.length > 0 && (
        <section className={styles.block}>
          <h2>How to prepare</h2>
          {line.dose && <p className={styles.dose}>{line.dose}</p>}
          {line.prep.map((step) => <p key={step}>{step}</p>)}
        </section>
      )}

      <section className={styles.block}>
        <h2>Ingredients and specification</h2>
        {sku.ingredients ? <p>{sku.ingredients}</p> : <p>The ingredient list, allergens and the spec sheet for this SKU are sent on request with the quote.</p>}
        {sku.allergens && <p><strong>Allergens:</strong> {sku.allergens}</p>}
        <p><SiteLink href="/certificates">See certificates</SiteLink></p>
      </section>

      {recipes.length > 0 && (
        <section className={styles.block}>
          <h2>Recipes with {page.name}</h2>
          <ul className={styles.links}>
            {recipes.map((post) => <li key={post.path}><SiteLink href={post.path}>{post.title}</SiteLink></li>)}
          </ul>
        </section>
      )}

      {line.faq.length > 0 && (
        <section className={styles.block}>
          <h2>FAQ</h2>
          {line.faq.map((item) => (
            <details key={item.q} className={styles.faq}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </section>
      )}

      {siblings.length > 0 && (
        <section className={styles.block}>
          <h2>Other {line.name} flavours</h2>
          <ul className={styles.siblings}>
            {siblings.map((item) => <li key={item.path}><SiteLink href={item.path}>{item.sku.flavour}</SiteLink></li>)}
          </ul>
        </section>
      )}
    </main>
  );
}
