// SKU content: one JSON per SKU (src/content/products/<sku>.json), validated
// with zod at build time. Prices and Odoo ids are not stored here; they come
// from the price list (src/data/shop-prices.json) so the cart and the page
// never differ. null means "not supplied yet" and shows as Coming soon.
import { z } from "zod";
import { PRODUCT_FILES } from "./files";

const text = z.string().min(1);
const recipe = z.object({ steps: z.array(text).min(1), yield: text.optional() }).strict().nullable();

const skuSchema = z.object({
  id: z.string().regex(/^[A-Za-z0-9-]+$/),
  sku: z.string().nullable(),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  line: z.string().regex(/^[a-z0-9-]+$/),
  lineName: text,
  lineRoute: z.string().startsWith("/"),
  flavour: text,
  name: text,
  pack: text,
  packGrams: z.number().positive().nullable(),
  gtin: z.string().regex(/^\d{8,14}$/).nullable(),
  description: z.array(z.string()),
  numbers: z.object({
    dose: text.nullable(),
    cupsPerPack: text.nullable(),
    prepTime: text.nullable(),
    shelfLife: text.nullable(),
  }).strict(),
  recipes: z.object({ hot: recipe, iced: recipe, frappe: recipe }).strict(),
  nutrition: z.array(z.object({ label: text, per100g: text, perServing: text.optional() }).strict()).nullable(),
  ingredients: text.nullable(),
  allergens: text.nullable(),
  storage: text.nullable(),
  packaging: z.object({
    unitsPerCarton: z.number().positive().nullable(),
    cartonWeight: text.nullable(),
    cartonSize: text.nullable(),
    pallet: text.nullable(),
  }).strict(),
  specSheet: z.string().startsWith("/").nullable(),
  faq: z.array(z.object({ q: text, a: text }).strict()),
}).strict();

export type SkuContent = z.infer<typeof skuSchema>;

export const SKU_CONTENT: readonly SkuContent[] = PRODUCT_FILES.map((data) => {
  const parsed = skuSchema.safeParse(data);
  if (!parsed.success) throw new Error(`Invalid SKU content ${(data as { id?: string }).id}: ${parsed.error.message}`);
  return parsed.data;
});

const keys = new Set(SKU_CONTENT.map((item) => `${item.line}/${item.slug}`));
if (keys.size !== SKU_CONTENT.length) throw new Error("Two SKU files share a line and slug");
