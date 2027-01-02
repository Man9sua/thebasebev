import { SiteLink } from "@/components/site/SiteLink";
import { BlogProductCard, type BlogProductCardData } from "@/components/resources/BlogProductCard";
import blogStyles from "@/components/resources/BlogArticlePage.module.css";
import { whatsAppHref } from "@/components/resources/blog-contact";
import { getProductPackshot } from "@/data/product-packshots";
import { blogProductCard } from "@/data/blog-products";
import { ReadAlso } from "@/components/resources/ReadAlso";
import {
  amountText, DRINK_TYPES, LABELS, RECIPE_LINES, RECIPES, recipeCards, recipesForLine, relatedRecipes, SEASONS, TEMPERATURES,
  type Recipe, type RecipeIngredient,
} from "@/lib/recipes";
import type { SkuPage } from "@/lib/sku-pages";
import { RecipeBrowser } from "./RecipeBrowser";
import { RecipeCard } from "./RecipeCard";
import { RecipeView } from "./RecipeView";
import styles from "./Recipes.module.css";
import { SITE_FACTS } from "@/content/site-facts";

// Photo order: the SKU's own pack shot, then the exact product photo from the blog
// cards, then the line pack. A line pack of another flavour is never used.
function productCard(page: SkuPage): BlogProductCardData {
  const packshot = getProductPackshot(page.content.line);
  const exact = blogProductCard({ slug: page.content.line, flavor: page.content.flavour });
  const linePackIsGeneric = packshot && !/tin|sachet/i.test(packshot.alt);
  const image = page.gallery[0].src
    ? { src: page.gallery[0].src, alt: page.gallery[0].alt }
    : exact ? exact.image
    : packshot && linePackIsGeneric ? { src: packshot.src, srcSet: packshot.srcSet, alt: `${page.content.lineName} by The Base` } : { src: "/images/logo.svg", alt: "The Base" };
  return {
    slug: page.content.line,
    flavor: page.content.flavour,
    name: page.content.name,
    pack: page.content.pack,
    line: page.content.lineName,
    route: page.path,
    image,
  };
}

function HelpBlock({ title }: { title: string }) {
  return (
    <section className={blogStyles.help} aria-labelledby="recipe-help-title">
      <div>
        <h2 id="recipe-help-title">Need help with your menu?</h2>
        <p>We develop drinks for cafés and chains. Taste them at our Al Quoz showroom, {SITE_FACTS.showroom.hoursSentence}.</p>
      </div>
      <div className={blogStyles.helpActions}>
        <a className={blogStyles.helpPrimary} href={whatsAppHref(`Hi, I saw your recipe ${title} and need help with our drinks menu`)} target="_blank" rel="noreferrer noopener">
          Ask on WhatsApp
        </a>
        <SiteLink className={blogStyles.helpSecondary} href={`/contacts?topic=${encodeURIComponent(title)}`}>Contact us</SiteLink>
      </div>
    </section>
  );
}

function IngredientRows({ items }: { items: RecipeIngredient[] }) {
  return (
    <tbody>
      {items.map((item) => (
        <tr key={`${item.name}-${String(item.amount)}`}>
          <th scope="row">{item.name}</th>
          <td>{amountText(item)}</td>
        </tr>
      ))}
    </tbody>
  );
}

export function RecipesIndexPage() {
  const groups = {
    line: RECIPE_LINES.map((line) => ({ value: line.slug, label: line.name })),
    temp: TEMPERATURES.filter((value) => RECIPES.some((recipe) => recipe.temperature === value)).map((value) => ({ value, label: LABELS.temperature[value] })),
    type: DRINK_TYPES.filter((value) => RECIPES.some((recipe) => recipe.drink_type === value)).map((value) => ({ value, label: LABELS.drink_type[value] })),
    season: SEASONS.filter((value) => RECIPES.some((recipe) => recipe.season.includes(value))).map((value) => ({ value, label: LABELS.season[value] })),
  };
  return (
    <main id="main" className={styles.page}>
      <header className={styles.head}>
        <h1>Drink Recipes</h1>
        <p>Café drink recipes with exact doses, built on The Base ingredients.</p>
      </header>
      <RecipeBrowser cards={recipeCards().sort((a, b) => Number(Boolean(b.image)) - Number(Boolean(a.image)))} groups={groups} />
      {/* The browser's filters are buttons, so without these links a line page could be reached from nowhere on the site. */}
      <nav className={styles.lineLinks} aria-labelledby="recipe-lines">
        <h2 id="recipe-lines">Recipes by product line</h2>
        <ul>
          {RECIPE_LINES.map((line) => <li key={line.slug}><SiteLink href={line.path}>{line.name}</SiteLink></li>)}
        </ul>
      </nav>
    </main>
  );
}

export function RecipeLinePage({ line }: { line: { slug: string; name: string } }) {
  const recipes = recipesForLine(line.slug);
  return (
    <main id="main" className={styles.page}>
      <nav className={styles.crumbs} aria-label="Breadcrumb">
        <SiteLink href="/recipes">Recipes</SiteLink>
        <span aria-hidden="true">›</span>
        <span aria-current="page">{line.name}</span>
      </nav>
      <header className={styles.head}>
        <h1>{line.name} Drink Recipes</h1>
        <p>{recipes.length} {recipes.length === 1 ? "recipe" : "recipes"} with The Base {line.name}, with doses for café service.</p>
      </header>
      <ul className={styles.grid}>
        {recipeCards(recipes).map((card) => <li key={card.slug}><RecipeCard card={card} /></li>)}
      </ul>
      <p className={styles.allLink}><SiteLink href="/recipes">All drink recipes</SiteLink></p>
    </main>
  );
}

export function RecipePage({ recipe }: { recipe: Recipe }) {
  const related = relatedRecipes(recipe);
  return (
    <main id="main" className={styles.page}>
      <RecipeView slug={recipe.slug} line={recipe.line} />
      <article className={styles.article}>
        <nav className={styles.crumbs} aria-label="Breadcrumb">
          <SiteLink href="/recipes">Recipes</SiteLink>
          <span aria-hidden="true">›</span>
          <SiteLink href={`/recipes/line/${recipe.line}`}>{recipe.lineName}</SiteLink>
          <span aria-hidden="true">›</span>
          <span aria-current="page">{recipe.title}</span>
        </nav>
        <h1 className={styles.title}>{recipe.title} Recipe</h1>
        <p className={styles.intro}>{recipe.intro}</p>

        {/* Desktop: photo left, recipe card right; the method runs full width below. */}
        <div className={recipe.hasImage ? styles.recipeTop : undefined}>
        {recipe.hasImage && (
          // eslint-disable-next-line @next/next/no-img-element -- static export, images ship pre-sized
          <img className={styles.hero} src={recipe.image} alt={recipe.image_alt} width={1200} height={1500} fetchPriority="high" />
        )}

        <section className={styles.recipeCard} aria-label="Recipe card">
          <dl className={styles.facts}>
            {recipe.cup_ml ? <div><dt>Cup</dt><dd>{recipe.cup_ml} ml</dd></div> : null}
            <div><dt>Time</dt><dd>{recipe.prep_time_min} min</dd></div>
            <div><dt>Temperature</dt><dd>{LABELS.temperature[recipe.temperature]}</dd></div>
          </dl>
          <table className={styles.ingredients}>
            <caption>{recipe.title}</caption>
            <IngredientRows items={recipe.ingredients} />
          </table>
          {recipe.sub_recipe && (
            <table className={styles.ingredients}>
              <caption>{recipe.sub_recipe.title}</caption>
              <IngredientRows items={recipe.sub_recipe.ingredients} />
            </table>
          )}
        </section>
        </div>

        <section className={styles.block}>
          <h2>Method</h2>
          <ol className={styles.steps}>{recipe.steps.map((step) => <li key={step}>{step}</li>)}</ol>
          <p className={styles.allLink}><SiteLink href="/barista-guide">Standard doses for every base</SiteLink></p>
          <p className={styles.allLink}><SiteLink href="/my-menu">Print this drink as a recipe card for your team</SiteLink></p>
        </section>

        {recipe.productPages.length > 0 && (
          <section className={styles.block}>
            <h2>Products in this recipe</h2>
            <div className={styles.products}>
              {recipe.productPages.map((page) => (
                <BlogProductCard key={page.path} product={productCard(page)} article={recipe.title} source="recipe" recipeSlug={recipe.slug} />
              ))}
            </div>
          </section>
        )}

        {recipeCards(related).some((card) => card.image) && (
          <section className={styles.block}>
            <h2>More recipes</h2>
            <ul className={styles.grid}>
              {recipeCards(related).filter((card) => card.image).map((card) => <li key={card.slug}><RecipeCard card={card} /></li>)}
            </ul>
          </section>
        )}

        <ReadAlso line={recipe.line} />

        <HelpBlock title={recipe.title} />
      </article>
    </main>
  );
}

// "Recipes with this product" on SKU pages: up to 4 recipes and a link to the filtered list.
export function ProductRecipes({ recipes, line, lineName }: { recipes: readonly Recipe[]; line: string; lineName: string }) {
  if (!recipes.length) return null;
  return (
    <>
      <ul className={styles.grid}>
        {recipeCards(recipes).filter((card) => card.image).slice(0, 4).map((card) => <li key={card.slug}><RecipeCard card={card} /></li>)}
      </ul>
      <p className={styles.allLink}><SiteLink href={`/recipes?line=${line}`}>All {lineName} recipes</SiteLink></p>
    </>
  );
}
