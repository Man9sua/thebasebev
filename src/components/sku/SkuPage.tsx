import { SiteLink } from "@/components/site/SiteLink";
import { BLOG_POSTS } from "@/data/blog";
import { SITE_FACTS } from "@/content/site-facts";
import { formatExclVat, formatInclVat } from "@/lib/shop-payment";
import { LINE_RECIPES } from "@/data/line-recipes";
import { pairedSkuPages, type SkuPage as SkuPageData } from "@/lib/sku-pages";
import { SkuBuyBox } from "./SkuBuyBox";
import { ProductRecipes } from "@/components/recipes/RecipePages";
import { recipesForProduct } from "@/lib/recipes";
import styles from "./SkuPage.module.css";

const SOON = "Coming soon";
const DASH = "On request";

// Company facts that hold for every SKU; they fill the FAQ up to four questions.
const FACT_FAQ = [
  { q: "Is there a minimum order?", a: `This product ships from one pack, ${SITE_FACTS.leadTime.toLowerCase()}. ${SITE_FACTS.newProductMinimum} developed for your brand.` },
  { q: "How much is delivery in the UAE?", a: "AED 30 per order, free from AED 500." },
  { q: "Which certificates do you have?", a: `${SITE_FACTS.certificates.join(", ")}. Made in our own factory in the UAE.` },
  { q: "Can I get a sample first?", a: "Yes. Samples for cafés are free. Ask on WhatsApp or visit the showroom in Al Quoz, Mon to Sat 9:00 to 18:00." },
];

function Value({ children }: { children: string | number | null | undefined }) {
  return children === null || children === undefined || children === "" ? <span className={styles.soon}>{DASH}</span> : <>{children}</>;
}

// Until the SKU has its own recipe, the card shows the line recipe from the line page.
function RecipeCard({ title, recipe, fromLine, line }: { title: string; recipe: { steps: string[]; yield?: string } | null; fromLine: boolean; line: string }) {
  return (
    <div className={styles.recipe}>
      <h3>{title}</h3>
      {recipe ? (
        <>
          <ol>{recipe.steps.map((step) => <li key={step}>{step}</li>)}</ol>
          {(recipe.yield || fromLine) && (
            <p className={styles.recipeNote}>{[recipe.yield, fromLine ? `${line} line recipe` : null].filter(Boolean).join(", ")}</p>
          )}
        </>
      ) : (
        <p className={styles.soon}>{SOON}</p>
      )}
    </div>
  );
}

export function SkuPage({ page, packs }: { page: SkuPageData; packs: { label: string; href: string; current: boolean }[] }) {
  const { content } = page;
  const price = page.unitAmount === null ? null : formatInclVat(page.unitAmount);
  const priceExcl = page.unitAmount === null ? null : formatExclVat(page.unitAmount);
  const lineRecipes = LINE_RECIPES[content.line] ?? {};
  const recipes = BLOG_POSTS.filter((post) =>
    post.products?.some((ref) => ref.slug === content.line && ref.flavor.toLowerCase() === content.flavour.toLowerCase()),
  ).slice(0, 3);
  const faq = [...content.faq, ...FACT_FAQ].slice(0, 4);
  const productRecipes = recipesForProduct(page);
  const paired = pairedSkuPages(page);

  return (
    <main className={styles.page} data-sku={content.sku ?? content.id} data-sku-name={content.name}>
      <nav className={styles.crumbs} aria-label="Breadcrumb">
        <SiteLink href="/">Home</SiteLink>
        <span aria-hidden="true">/</span>
        <SiteLink href="/shop">Products</SiteLink>
        <span aria-hidden="true">/</span>
        <SiteLink href={content.lineRoute}>{content.lineName}</SiteLink>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{content.name}</span>
      </nav>

      <section className={styles.top}>
        <div className={styles.gallery} aria-label="Product photos">
          {page.gallery.map((frame, index) => (
            <figure key={frame.label} className={`${styles.frame} ${index === 0 ? styles.frameMain : ""}`}>
              {frame.src ? (
                // eslint-disable-next-line @next/next/no-img-element -- static export, files ship pre-sized
                <img src={frame.src} alt={frame.alt} width={900} height={1200} loading={index === 0 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : undefined} />
              ) : (
                <div className={styles.placeholder} role="img" aria-label={`${frame.label}, photo coming soon`}>
                  <span>{frame.label}, photo coming soon</span>
                </div>
              )}
            </figure>
          ))}
        </div>

        <div className={styles.summary}>
          <h1 className={styles.title}>{content.name}</h1>
          <p className={styles.flavour}>Flavour: {content.flavour}</p>
          <p className={styles.skuCode}>SKU: <Value>{content.sku}</Value></p>
          <SkuBuyBox
            line={content.line}
            flavour={content.flavour}
            name={content.name}
            sku={content.sku}
            price={price}
            priceExcl={priceExcl}
            sellable={page.sellable}
            packs={packs}
            path={page.path}
          />
          <ul className={styles.terms}>
            <li>UAE delivery AED 30, free from AED 500</li>
            <li>{SITE_FACTS.minimumOrder}</li>
            <li>{SITE_FACTS.leadTime}</li>
          </ul>
        </div>
      </section>

      <section className={styles.numbers} aria-label="Key numbers">
        <div><span>Dose</span><strong><Value>{content.numbers.dose}</Value></strong></div>
        <div><span>Cups per pack</span><strong><Value>{content.numbers.cupsPerPack}</Value></strong></div>
        <div><span>Prep time</span><strong><Value>{content.numbers.prepTime}</Value></strong></div>
        <div><span>Shelf life</span><strong><Value>{content.numbers.shelfLife}</Value></strong></div>
      </section>

      {content.description.length > 0 && (
        <section className={styles.block}>
          {content.description.map((line) => <p key={line}>{line}</p>)}
        </section>
      )}

      <section className={styles.block}>
        <h2>Recipe</h2>
        <div className={styles.recipes}>
          <RecipeCard title="Hot" recipe={content.recipes.hot ?? lineRecipes.hot ?? null} fromLine={!content.recipes.hot && Boolean(lineRecipes.hot)} line={content.lineName} />
          <RecipeCard title="Iced" recipe={content.recipes.iced ?? lineRecipes.iced ?? null} fromLine={!content.recipes.iced && Boolean(lineRecipes.iced)} line={content.lineName} />
          <RecipeCard title="Frappe" recipe={content.recipes.frappe ?? lineRecipes.frappe ?? null} fromLine={!content.recipes.frappe && Boolean(lineRecipes.frappe)} line={content.lineName} />
        </div>
      </section>

      <section className={styles.block}>
        <h2>Nutrition facts and ingredients</h2>
        {content.nutrition ? (
          <table className={styles.table}>
            <thead><tr><th scope="col">Per 100 g</th><th scope="col">Value</th><th scope="col">Per serving</th></tr></thead>
            <tbody>
              {content.nutrition.map((row) => (
                <tr key={row.label}><th scope="row">{row.label}</th><td>{row.per100g}</td><td><Value>{row.perServing}</Value></td></tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className={styles.soon}>Nutrition facts: {SOON}</p>
        )}
        <dl className={styles.specs}>
          <div><dt>Ingredients</dt><dd><Value>{content.ingredients}</Value></dd></div>
          <div><dt>Allergens</dt><dd><Value>{content.allergens}</Value></dd></div>
          <div><dt>Storage</dt><dd><Value>{content.storage}</Value></dd></div>
        </dl>
      </section>

      <section className={styles.block}>
        <h2>Packaging</h2>
        <dl className={styles.specs}>
          <div><dt>Pack</dt><dd>{content.pack}</dd></div>
          <div><dt>Packs per carton</dt><dd><Value>{content.packaging.unitsPerCarton}</Value></dd></div>
          <div><dt>Carton weight</dt><dd><Value>{content.packaging.cartonWeight}</Value></dd></div>
          <div><dt>Carton size</dt><dd><Value>{content.packaging.cartonSize}</Value></dd></div>
          <div><dt>Pallet</dt><dd><Value>{content.packaging.pallet}</Value></dd></div>
        </dl>
      </section>

      <section className={styles.block}>
        <h2>Certificates</h2>
        <p>{SITE_FACTS.certificates.join(", ")}. {SITE_FACTS.factory}.</p>
        <div className={styles.docs}>
          {page.specSheet ? (
            <a className={styles.secondaryLink} href={page.specSheet} download>Download spec sheet (PDF)</a>
          ) : (
            <span className={`${styles.secondaryLink} ${styles.disabled}`} aria-disabled="true">Download spec sheet (PDF), {SOON}</span>
          )}
          <SiteLink className={styles.textLink} href="/certificates">See certificates</SiteLink>
        </div>
      </section>

      {(productRecipes.length > 0 || recipes.length > 0) && (
        <section className={styles.block}>
          <h2>Recipes with this product</h2>
          <ProductRecipes recipes={productRecipes} line={content.line} lineName={content.lineName} />
          {recipes.length > 0 && (
            <ul className={styles.links}>
              {recipes.map((post) => <li key={post.path}><SiteLink href={post.path}>{post.title}</SiteLink></li>)}
            </ul>
          )}
        </section>
      )}

      <section className={styles.block}>
        <h2>FAQ</h2>
        {faq.map((item) => (
          <details key={item.q} className={styles.faq}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </section>

      {paired.length > 0 && (
        <section className={styles.block}>
          <h2>Often bought with</h2>
          <ul className={styles.paired}>
            {paired.map((item) => (
              <li key={item.path}>
                <SiteLink href={item.path} className={styles.pairedCard}>
                  <span className={styles.pairedName}>{item.content.name}</span>
                  <span className={styles.pairedMeta}>{item.content.lineName}</span>
                  <span>{item.unitAmount === null ? "Get price" : formatInclVat(item.unitAmount)}</span>
                </SiteLink>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
