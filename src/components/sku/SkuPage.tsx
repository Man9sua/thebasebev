import { FaqAccordion } from "@/components/site/FaqAccordion";
import { LINE_KEYWORDS } from "@/data/line-keywords";
import { SiteLink } from "@/components/site/SiteLink";
import { BLOG_POSTS } from "@/data/blog";
import { SITE_FACTS } from "@/content/site-facts";
import { formatExclVat, formatInclVat, formatShopMoney } from "@/lib/shop-payment";
import { LINE_RECIPES } from "@/data/line-recipes";
import { marketContacts } from "@/lib/market-contacts";
import { madeIn, pairedSkuPages, type SkuPage as SkuPageData } from "@/lib/sku-pages";
import { SkuBuyBox } from "./SkuBuyBox";
import { SkuGallery } from "./SkuGallery";
import { ProductRecipes } from "@/components/recipes/RecipePages";
import { cupCost } from "@/lib/cup-cost";
import { recipesForProduct } from "@/lib/recipes";
import { LINE_PAGES } from "@/data/line-pages";
import { getShopProduct } from "@/data/shop";
import { LINE_HERO } from "@/data/line-hero";
import { videoForProduct } from "@/data/line-videos";
import { LoopVideo } from "@/components/video/LoopVideo";
import { preload } from "react-dom";
import { ProductAbout } from "@/components/site/ProductAbout";
import { LINE_NUTRITION } from "@/data/line-nutrition";
import { lineNutritionFits } from "@/lib/sku-nutrition";
import { ShopPackImage } from "@/components/shop/ShopPackImage";
import { HomeAddToCart } from "@/components/home/HomeAddToCart";
import { PreviewFlag } from "./PreviewFlag";
import styles from "./SkuPage.module.css";
import { UAE_DELIVERY_FEE_LABEL, UAE_DELIVERY_TERMS, UAE_FREE_DELIVERY_FROM_LABEL } from "@/lib/uae-terms";

// Empty values are hidden for visitors; with ?preview=1 editors see what is still missing.
// A missing value leaves no words in the page: its label and "coming soon" are drawn by the style sheet
// from data-missing, so a crawler or a copy of the page never reads an empty "Ingredients".

// Company facts that hold for every SKU; they fill the FAQ up to four questions.
const FACT_FAQ = [
  SITE_FACTS.minimumOrderFaq,
  { q: "How much is delivery in the UAE?", a: `${UAE_DELIVERY_FEE_LABEL} per order, free from ${UAE_FREE_DELIVERY_FROM_LABEL}.` },
  { q: "Which certificates do you have?", a: `${SITE_FACTS.certificates.join(", ")}. Made in our own factory in the UAE.` },
  { q: "Can I get a sample first?", a: "Yes. Samples for cafés are free. Ask on WhatsApp or visit the showroom in Al Quoz, Mon to Sat 9:00 to 18:00." },
];

const filled = (value: string | number | null | undefined): value is string | number => value !== null && value !== undefined && value !== "";

function Rows({ rows }: { rows: [string, string | number | null | undefined][] }) {
  return <>{rows.map(([label, value]) => filled(value)
    ? <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
    : <div key={label} className={styles.previewOnly} data-missing={label} />)}</>;
}

function RecipeCard({ title, recipe }: { title: string; recipe: { steps: string[]; yield?: string } }) {
  return (
    <div className={styles.recipe}>
      <h3>{title}</h3>
      <ol>{recipe.steps.map((step) => <li key={step}>{step}</li>)}</ol>
      {recipe.yield && <p className={styles.recipeNote}>{recipe.yield}</p>}
    </div>
  );
}

export function SkuPage({ page, packs, market }: { page: SkuPageData; packs: { label: string; href: string; current: boolean }[]; market?: string | null }) {
  const { content } = page;
  // A country with its own distributor: the distributor names the price and delivers, so no UAE price or terms.
  const seller = market ? marketContacts(market) : null;
  const distributor = seller?.company ? seller : null;
  // Who answers a request from this page: the distributor of the market, or our own desk.
  const desk = marketContacts(market);
  // The name with plain spaces, for a message or a subject line.
  const plainName = content.name.replace(/\u00a0/g, " ");
  const price = distributor || page.unitAmount === null ? null : formatInclVat(page.unitAmount);
  const priceExcl = distributor || page.unitAmount === null ? null : formatExclVat(page.unitAmount);
  type Recipe = { steps: string[]; yield?: string };
  const ownRecipes = ([["Hot", content.recipes.hot], ["Iced", content.recipes.iced], ["Frappe", content.recipes.frappe]] as [string, Recipe | null][])
    .flatMap(([title, recipe]) => recipe ? [[title, recipe] as [string, Recipe]] : []);
  const hasLineRecipe = Object.values(LINE_RECIPES[content.line] ?? {}).some(Boolean);
  const lineTable = LINE_NUTRITION[content.line]?.[0] ?? null;
  const lineNutrition = !content.nutrition && lineTable && lineNutritionFits(content.numbers.dose, lineTable.caption) ? lineTable : null;
  const drinkPhoto = LINE_HERO[content.line]?.photo;
  const drinkSrcSet = drinkPhoto ? `${drinkPhoto.replace(/\.webp$/, "-480.webp")} 480w, ${drinkPhoto} 640w` : undefined;
  const drinkSizes = "(max-width: 767px) 80vw, 480px";
  // Frame 1 is the pack front; without it the line's drink photo leads and the other frames follow.
  const front = page.gallery[0].src ? page.gallery[0] : null;
  // The nutrition table is on the page, so its picture stays out of the gallery.
  const hasNutritionTable = Boolean(content.nutrition || lineNutrition);
  const extra = page.gallery.slice(1).filter((frame) => frame.src && !(hasNutritionTable && frame.label === "Nutrition facts"));
  const drinkLead = !front && Boolean(drinkPhoto);
  // A flavour whose own pack shot is not taken yet, on a line with no drink
  // photo either: the gallery column would be blank, so the text takes the full
  // width instead. The line's pouch is not borrowed here, because it carries
  // another flavour's name and this page has a Buy now button under it.
  const noPhotos = !front && !drinkLead && extra.length === 0;
  // The hero photo is the LCP element: start it from <head>, before the JS chunks.
  if (drinkLead && drinkPhoto) preload(drinkPhoto, { as: "image", imageSrcSet: drinkSrcSet, imageSizes: drinkSizes, fetchPriority: "high" });
  const cup = distributor ? null : cupCost(page);
  // The cup leads with the price without VAT, the figure a café sets against its margin. With VAT follows in brackets.
  const numbers = ([["One cup costs you", cup && `${formatShopMoney(cup.exVat)} ex VAT`, cup && `(${formatShopMoney(cup.inclVat)} incl. VAT)`], ["Dose", content.numbers.dose], ["Cups per pack", content.numbers.cupsPerPack], ["Prep time", content.numbers.prepTime], ["Shelf life", content.numbers.shelfLife]] as const)
    .filter(([, value]) => filled(value));
  // Dose, cups and shelf life already stand in the numbers strip above the text.
  const description = content.description
    .filter((line) => !(filled(content.numbers.cupsPerPack) && /cups? from one/i.test(line)))
    .map((line) => (filled(content.numbers.shelfLife) ? line.replace(/\s*Shelf life[^.]*\./i, "") : line).trim())
    .filter(Boolean);
  const specs: [string, string | null][] = [["Ingredients", content.ingredients], ["Allergens", content.allergens], ["Storage", content.storage]];
  const packaging: [string, string | number | null][] = [["Packs per carton", content.packaging.unitsPerCarton], ["Carton weight", content.packaging.cartonWeight], ["Carton size", content.packaging.cartonSize], ["Pallet", content.packaging.pallet]];
  const recipes = BLOG_POSTS.filter((post) =>
    post.products?.some((ref) => ref.slug === content.line && ref.flavor.toLowerCase() === content.flavour.toLowerCase()),
  ).slice(0, 3);
  // The certificates answer describes the UAE factory; sauces come from the one in Italy.
  const factFaq = content.line === "sauce"
    ? FACT_FAQ.map((item) => item.q === "Which certificates do you have?" ? { q: "Where is it made?", a: `In our own factory in ${madeIn(content.line)}.` } : item)
    : FACT_FAQ;
  const sellerFaq = distributor && { q: `Who sells it in ${distributor.country}?`, a: `Our distributor, ${distributor.company} in ${distributor.city}. Ask them for the price, the stock and the delivery day in your city.` };
  // Plain answers from this product's own numbers, then the company facts. No sales copy.
  const { dose, cupsPerPack, shelfLife } = content.numbers;
  const productFaq = [
    ...(filled(dose) ? [{ q: "How much do I use per cup?", a: `${dose}.${filled(cupsPerPack) ? ` One pack makes ${cupsPerPack}.` : ""}` }] : []),
    ...(filled(shelfLife) ? [{ q: "How long does it keep?", a: `${shelfLife} in the closed pack.` }] : []),
  ];
  const faq = sellerFaq
    ? [...productFaq, sellerFaq, ...factFaq.filter((item) => !/minimum order|delivery in the UAE|sample first/.test(item.q))].slice(0, 4)
    : [...productFaq, ...factFaq].slice(0, 4);
  const productRecipes = recipesForProduct(page);
  // A recipe post goes under recipes; a guide (opening a kiosk, pricing) is not a recipe and gets its own heading.
  const recipePosts = recipes.filter((post) => /recipe/i.test(post.title));
  const guidePosts = recipes.filter((post) => !/recipe/i.test(post.title));
  const lineDrinks = productRecipes.length === 0 ? (LINE_PAGES[content.line]?.recipes ?? []).slice(0, 2) : [];
  const paired = pairedSkuPages(page);
  const video = videoForProduct(content.line, content.flavour);

  return (
    <main id="main" className={styles.page} data-sku={content.sku ?? content.id} data-sku-name={content.name}>
      <PreviewFlag />
      <nav className={styles.crumbs} aria-label="Breadcrumb">
        <SiteLink href="/">Home</SiteLink>
        <span aria-hidden="true">›</span>
        <SiteLink href="/shop">Products</SiteLink>
        <span aria-hidden="true">›</span>
        <SiteLink href={content.lineRoute}>{content.lineName}</SiteLink>
        <span aria-hidden="true">›</span>
        <span aria-current="page">{content.name}</span>
      </nav>

      <section className={`${styles.top} ${drinkLead && extra.length === 0 ? styles.topDrink : ""} ${noPhotos ? styles.topTextOnly : ""}`}>
        <div className={styles.gallery} role="group" aria-label="Product photos" tabIndex={0} data-slider>
          {front || drinkLead ? (
            <SkuGallery
              key={page.path}
              lead={front ? { src: front.src!, alt: front.alt } : { src: drinkPhoto!, srcSet: drinkSrcSet, sizes: drinkSizes, alt: `${content.lineName} drink made with The Base`, drink: true }}
              rest={extra.map((frame) => ({ src: frame.src!, alt: frame.alt }))}
            />
          ) : extra.map((frame) => (
            <figure key={frame.label} className={styles.frame}>
              {/* eslint-disable-next-line @next/next/no-img-element -- static export, files ship pre-sized */}
              <img src={frame.src!} alt={frame.alt} width={1200} height={1200} loading="lazy" />
            </figure>
          ))}
          {page.gallery.filter((frame) => !frame.src).map((frame) => (
            <figure key={frame.label} className={`${styles.frame} ${styles.previewOnly}`}>
              <div className={styles.placeholder} data-missing={frame.label} />
            </figure>
          ))}
        </div>

        <div className={styles.summary}>
          <h1 className={styles.title}>{content.name}</h1>
          <p className={styles.flavour}>Flavour: {content.flavour}</p>
          {content.sku && <p className={styles.skuCode}>SKU: {content.sku}</p>}
          <SkuBuyBox
            line={content.line}
            flavour={content.flavour}
            name={content.name}
            sku={content.sku}
            price={price}
            priceExcl={priceExcl}
            cup={cup && `${formatShopMoney(cup.exVat)} a cup ex VAT${filled(content.numbers.cupsPerPack) ? `, ${content.numbers.cupsPerPack} in a pack` : ""}`}
            sellable={!distributor && page.sellable}
            packs={packs}
            path={page.path}
          />
          {distributor ? (
            <ul className={styles.terms}>
              <li><SiteLink href="/contacts">Sold and delivered in {distributor.country} by {distributor.company}, {distributor.city}</SiteLink></li>
            </ul>
          ) : (
            <ul className={styles.terms}>
              <li><SiteLink href="/delivery-returns">{UAE_DELIVERY_TERMS}</SiteLink></li>
              <li>{SITE_FACTS.minimumOrder}</li>
              <li>{page.sellable ? SITE_FACTS.stockDelivery : SITE_FACTS.leadTime}</li>
              {/* Risk reversal and authority beside the button (Cialdini, Influence): real policy and real certificates only. */}
              {page.sellable && <li><SiteLink href="/delivery-returns">{SITE_FACTS.returns}</SiteLink></li>}
              <li>{SITE_FACTS.certificatesLine}</li>
            </ul>
          )}
        </div>
      </section>

      {numbers.length > 0 && (
        <section className={styles.numbers} aria-label="Key numbers">
          {numbers.map(([label, value, note]) => <div key={label}><span>{label}</span><strong>{value}</strong>{note && <span>{note}</span>}</div>)}
        </section>
      )}

      {description.length > 0 && (
        <section className={styles.block}>
          {description.map((line) => <p key={line}>{line}</p>)}
        </section>
      )}

      {video && (
        <section className={styles.block}>
          <div className={styles.video}><LoopVideo file={video.file} pauseLabel="Pause video" playLabel="Play video" /></div>
        </section>
      )}

      {ownRecipes.length > 0 ? (
        <section className={styles.block}>
          <h2>Recipe</h2>
          <div className={styles.recipes}>{ownRecipes.map(([title, recipe]) => <RecipeCard key={title} title={title} recipe={recipe} />)}</div>
        </section>
      ) : lineDrinks.length > 0 ? (
        <section className={styles.block}>
          <h2>Drinks from this line</h2>
          <div className={styles.recipes}>
            {lineDrinks.map((drink) => (
              <div key={drink.name} className={styles.recipe}>
                <h3>{drink.name}</h3>
                <p className={styles.recipeNote}>{drink.serve}</p>
                <ul>{drink.rows.map(([name, amount]) => <li key={name}>{name}, {amount}</li>)}</ul>
                <p>{drink.method}</p>
              </div>
            ))}
          </div>
          <SiteLink className={styles.textLink} href="/recipes">All recipes</SiteLink>
        </section>
      ) : hasLineRecipe && (
        <p className={styles.recipeLine}>Recipe: see <SiteLink href={`${content.lineRoute}#how-to-prepare`}>{content.lineName} line</SiteLink></p>
      )}

      <ProductAbout line={content.line} inColumn />

      {(content.nutrition || lineNutrition || specs.some(([, value]) => filled(value))) && (
        <section className={styles.block}>
          {/* Folded (Weinschenk, 100 Things: people take in information in small chunks). The decision numbers stay above. */}
          <details className={styles.fold}>
          <summary><h2>Nutrition facts and ingredients</h2></summary>
          {content.nutrition ? (
            <table className={styles.table}>
              <thead><tr><th scope="col">Nutrient</th><th scope="col">Per 100 g</th>{content.nutrition.some((row) => row.perServing) && <th scope="col">Per serving of base</th>}</tr></thead>
              <tbody>
                {content.nutrition.map((row) => (
                  <tr key={row.label}><th scope="row">{row.label}</th><td>{row.per100g}</td>{row.perServing && <td>{row.perServing}</td>}</tr>
                ))}
              </tbody>
            </table>
          ) : lineNutrition && (
            <>
              <p className={styles.lineNote}>{content.lineName} line, {lineNutrition.caption.toLowerCase()}</p>
              <table className={styles.table}>
                <thead><tr><th scope="col">Nutrient</th><th scope="col">Per serving</th><th scope="col">Daily value</th></tr></thead>
                <tbody>{lineNutrition.rows.map((row) => <tr key={row.label}><th scope="row">{row.label}</th><td>{row.value}</td><td>{row.dv ?? ""}</td></tr>)}</tbody>
              </table>
            </>
          )}
          <dl className={styles.facts}><Rows rows={specs} /></dl>
          {page.specSheet && <a className={`${styles.specFile} ds-btn-secondary`} href={page.specSheet} download>Download the specification (PDF)</a>}
          </details>
        </section>
      )}

      {/* No specification on file yet: say where to get it, instead of three empty lines. */}
      {!page.specSheet && !specs.every(([, value]) => filled(value)) && (
        <section className={styles.block}>
          <h2>Ingredients, allergens and storage</h2>
          <p>
            They are in the specification of {content.name}. We send the file on request:{" "}
            <a href={`${desk.whatsapp.href}?text=${encodeURIComponent(`Hello, please send the specification of ${plainName}`)}`} target="_blank" rel="noopener noreferrer">ask on WhatsApp</a>
            {" "}or write to{" "}
            <a href={`mailto:${desk.email}?subject=${encodeURIComponent(`Specification: ${plainName}`)}`}>{desk.email}</a>.
          </p>
        </section>
      )}

      {packaging.some(([, value]) => filled(value)) ? (
        <section className={styles.block}>
          <details className={styles.fold}>
            <summary><h2>Packaging</h2></summary>
            <dl className={styles.specs}>
              <div><dt>Pack</dt><dd>{content.pack}</dd></div>
              <Rows rows={packaging} />
            </dl>
          </details>
        </section>
      ) : null}

      <section className={styles.block}>
        <h2>{content.line === "sauce" ? "Factory" : "Certificates"}</h2>
        <p>{content.line === "sauce" ? `Own factory in ${madeIn(content.line)}.` : `${SITE_FACTS.certificates.join(", ")}. ${SITE_FACTS.factory}.`}</p>
        <div className={styles.docs}>
          {content.line !== "sauce" && <SiteLink className={styles.textLink} href="/certificates">See certificates</SiteLink>}
        </div>
      </section>

      {(productRecipes.length > 0 || recipePosts.length > 0) && (
        <section className={styles.block}>
          <h2>Recipes with this product</h2>
          <ProductRecipes recipes={productRecipes} line={content.line} lineName={content.lineName} />
          {recipePosts.length > 0 && (
            <ul className={styles.links}>
              {recipePosts.map((post) => <li key={post.path}><SiteLink href={post.path}>{post.title}</SiteLink></li>)}
            </ul>
          )}
        </section>
      )}
      {guidePosts.length > 0 && (
        <section className={styles.block}>
          <h2>Guides with this product</h2>
          <ul className={styles.links}>
            {guidePosts.map((post) => <li key={post.path}><SiteLink href={post.path}>{post.title}</SiteLink></li>)}
          </ul>
        </section>
      )}

      <FaqAccordion id="sku-faq" items={faq} title="FAQ" tone="white" className={styles.faqFlush} />

      {LINE_KEYWORDS[content.line] && <p className={styles.recipeLine}>See all flavours: <SiteLink href={content.lineRoute}>{LINE_KEYWORDS[content.line]}</SiteLink></p>}

      {paired.length > 0 && (
        <section className={styles.block}>
          <h2>Often bought with</h2>
          <ul className={styles.paired}>
            {paired.map((item) => {
              const shop = getShopProduct(item.content.line);
              return (
                <li key={item.path} className={styles.pairedCard}>
                  <SiteLink href={item.path} className={styles.pairedThumb} tabIndex={-1} aria-hidden="true">
                    {shop && <ShopPackImage product={shop} flavor={item.content.flavour} sizes="72px" thumb />}
                  </SiteLink>
                  <SiteLink href={item.path} className={styles.pairedName}>{item.content.name}</SiteLink>
                  <span className={styles.pairedMeta}>{distributor || item.unitAmount === null ? item.content.lineName : formatInclVat(item.unitAmount)}</span>
                  {!distributor && item.sellable && <HomeAddToCart line={item.content.line} flavour={item.content.flavour} name={item.content.name} sku={item.content.sku ?? item.content.id} source="sku_often_bought" />}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </main>
  );
}
