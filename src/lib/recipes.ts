// Recipes section: one JSON per recipe in content/recipes/<slug>.json, validated
// with zod at build time. Fields stay flat so a Google Sheet can replace the
// files later. Doses come only from the recipe sheet; null means "not supplied".
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { CATALOG_PRODUCTS } from "@/data/catalog";
import { SKU_PAGES, type SkuPage } from "@/lib/sku-pages";
import icedHojichaCheeseCream from "../../content/recipes/iced-hojicha-cheese-cream.json";
import hotHojichaLatte from "../../content/recipes/hot-hojicha-latte.json";
import icedHojichaLatte from "../../content/recipes/iced-hojicha-latte.json";
import persianBlueColdFoam from "../../content/recipes/persian-blue-cold-foam.json";
import pinkDragonCloud from "../../content/recipes/pink-dragon-cloud.json";
import blueVanillaHojichaCloud from "../../content/recipes/blue-vanilla-hojicha-cloud.json";
import icedPeachMangoCreamTea from "../../content/recipes/iced-peach-mango-cream-tea.json";
import spicedMasala from "../../content/recipes/spiced-masala.json";
import matchaCheesecakeLatte from "../../content/recipes/matcha-cheesecake-latte.json";
import rafBananaBreadSaltedCaramel from "../../content/recipes/raf-banana-bread-salted-caramel.json";
import hotChocolate from "../../content/recipes/hot-chocolate.json";
import icedUbeCheeseCream from "../../content/recipes/iced-ube-cheese-cream.json";
import icedPinkMatchaCheeseCream from "../../content/recipes/iced-pink-matcha-cheese-cream.json";
import saffronFoamHotChocolate from "../../content/recipes/saffron-foam-hot-chocolate.json";
import saffronCloudHotChocolate from "../../content/recipes/saffron-cloud-hot-chocolate.json";
import karakGingerChaiLatte from "../../content/recipes/karak-ginger-chai-latte.json";
import sourLemonadeAnyPuree from "../../content/recipes/sour-lemonade-any-puree.json";
import lycheePetalMojito from "../../content/recipes/lychee-petal-mojito.json";
import icedMatchaNoAddedSugar from "../../content/recipes/iced-matcha-no-added-sugar.json";
import icedMontBlanc from "../../content/recipes/iced-mont-blanc.json";
import icedChocolateFoamEspresso from "../../content/recipes/iced-chocolate-foam-espresso.json";

// Add each new recipe file here (one import per file).
const FILES: unknown[] = [icedHojichaCheeseCream, hotHojichaLatte, icedHojichaLatte, persianBlueColdFoam, pinkDragonCloud, blueVanillaHojichaCloud, icedPeachMangoCreamTea, spicedMasala, matchaCheesecakeLatte, rafBananaBreadSaltedCaramel, hotChocolate, icedUbeCheeseCream, icedPinkMatchaCheeseCream, saffronFoamHotChocolate, saffronCloudHotChocolate, karakGingerChaiLatte, sourLemonadeAnyPuree, lycheePetalMojito, icedMatchaNoAddedSugar, icedMontBlanc, icedChocolateFoamEspresso];

export const DRINK_TYPES = ["latte", "frappe", "milkshake", "matcha", "chai", "iced_tea", "hot_chocolate", "mocktail", "lemonade"] as const;
export const TEMPERATURES = ["hot", "cold", "blended"] as const;
export const SEASONS = ["all_year", "winter", "summer", "ramadan", "christmas"] as const;

const ingredient = z.object({
  name: z.string().min(1),
  amount: z.union([z.number(), z.string()]),
  unit: z.string(),
  product_slug: z.string().optional(),
}).strict();

const recipeSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  intro: z.string().min(1),
  image: z.string().startsWith("/images/"),
  image_alt: z.string().min(1),
  line: z.string().regex(/^[a-z0-9-]+$/),
  drink_type: z.enum(DRINK_TYPES),
  temperature: z.enum(TEMPERATURES),
  season: z.array(z.enum(SEASONS)).min(1),
  dairy_free: z.boolean(),
  sugar_free: z.boolean(),
  cup_ml: z.number().positive().nullable(),
  prep_time_min: z.number().positive(),
  ingredients: z.array(ingredient).min(1),
  sub_recipe: z.object({ title: z.string().min(1), ingredients: z.array(ingredient).min(1) }).strict().nullable(),
  steps: z.array(z.string().min(1)).min(3).max(6),
  products: z.array(z.string()),
  tags: z.array(z.string()),
  published_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  updated_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
}).strict();

export type RecipeData = z.infer<typeof recipeSchema>;
export type RecipeIngredient = z.infer<typeof ingredient>;

const LINE_NAMES = new Map(CATALOG_PRODUCTS.map((product) => [product.slug, product.name]));
const SKU_BY_SLUG = new Map(SKU_PAGES.map((page) => [page.content.slug, page]));

export type Recipe = RecipeData & {
  path: string;
  lineName: string;
  hasImage: boolean;
  productPages: SkuPage[];
};

export const RECIPES: readonly Recipe[] = FILES.map((data) => {
  const parsed = recipeSchema.safeParse(data);
  if (!parsed.success) throw new Error(`Invalid recipe ${(data as { slug?: string }).slug}: ${parsed.error.message}`);
  const recipe = parsed.data;
  const lineName = LINE_NAMES.get(recipe.line);
  if (!lineName) throw new Error(`Recipe ${recipe.slug}: unknown line ${recipe.line}`);
  const linked = [...recipe.ingredients, ...(recipe.sub_recipe?.ingredients ?? [])].flatMap((item) => (item.product_slug ? [item.product_slug] : []));
  for (const slug of [...recipe.products, ...linked]) {
    if (!SKU_BY_SLUG.has(slug)) throw new Error(`Recipe ${recipe.slug}: unknown product ${slug}`);
  }
  return {
    ...recipe,
    path: `/recipes/${recipe.slug}`,
    lineName,
    // A line's campaign hero is not a photo of this drink, so it does not count as the recipe's own photo.
    hasImage: !recipe.image.startsWith("/images/hero-") && fs.existsSync(path.join(process.cwd(), "public", recipe.image)),
    productPages: recipe.products.map((slug) => SKU_BY_SLUG.get(slug)!),
  };
}).sort((a, b) => b.published_at.localeCompare(a.published_at) || a.title.localeCompare(b.title));

if (new Set(RECIPES.map((recipe) => recipe.slug)).size !== RECIPES.length) throw new Error("Two recipes share a slug");

export const RECIPE_LINES = [...new Set(RECIPES.map((recipe) => recipe.line))]
  .map((slug) => ({ slug, name: LINE_NAMES.get(slug)!, path: `/recipes/line/${slug}` }));

export function findRecipe(route: string) {
  return RECIPES.find((recipe) => recipe.path === route);
}

export function findRecipeLine(route: string) {
  return RECIPE_LINES.find((line) => line.path === route);
}

export function recipesForLine(line: string) {
  return RECIPES.filter((recipe) => recipe.line === line);
}

export function recipesForProduct(page: SkuPage) {
  return RECIPES.filter((recipe) => recipe.products.includes(page.content.slug));
}

export function relatedRecipes(recipe: Recipe, count = 4) {
  return RECIPES.filter((item) => item.line === recipe.line && item.slug !== recipe.slug).slice(0, count);
}

export const LABELS = {
  temperature: { hot: "Hot", cold: "Cold", blended: "Blended" },
  drink_type: {
    latte: "Latte", frappe: "Frappe", milkshake: "Milkshake", matcha: "Matcha", chai: "Chai",
    iced_tea: "Iced tea", hot_chocolate: "Hot chocolate", mocktail: "Mocktail", lemonade: "Lemonade",
  },
  season: { all_year: "All year", winter: "Winter", summer: "Summer", ramadan: "Ramadan", christmas: "Christmas" },
} as const;

export function amountText(item: RecipeIngredient) {
  return typeof item.amount === "number" ? `${item.amount}${item.unit ? ` ${item.unit}` : ""}` : item.amount;
}

// Plain data for the client filter grid.
export type RecipeCardData = {
  slug: string; path: string; title: string; image: string | null; imageAlt: string; packImage: string | null; line: string; lineName: string;
  drinkType: string; temperature: string; season: string[]; dairyFree: boolean; sugarFree: boolean;
};

// Until a drink has its own photo, its card shows the pack of its line.
function linePack(line: string) {
  const file = `/images/pack-${line}.webp`;
  return fs.existsSync(path.join(process.cwd(), "public", file)) ? file : null;
}

export function recipeCards(list: readonly Recipe[] = RECIPES): RecipeCardData[] {
  return list.map((recipe) => ({
    slug: recipe.slug, path: recipe.path, title: recipe.title, image: recipe.hasImage ? recipe.image : null, imageAlt: recipe.image_alt, packImage: linePack(recipe.line),
    line: recipe.line, lineName: recipe.lineName, drinkType: recipe.drink_type, temperature: recipe.temperature,
    season: recipe.season, dairyFree: recipe.dairy_free, sugarFree: recipe.sugar_free,
  }));
}
