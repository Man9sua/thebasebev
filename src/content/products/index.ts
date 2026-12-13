// SKU content for product pages: one JSON per product line, validated at
// build time. Prices and Odoo ids are not stored here; they come from the
// price list (src/data/shop-prices.json) so the cart and the page never differ.
import { z } from "zod";
import addOns from "./add-ons.json";
import atHome from "./at-home.json";
import chaiLatte from "./chai-latte.json";
import chocolate from "./chocolate.json";
import colourCollection from "./colour-collection.json";
import cordial from "./cordial.json";
import creamLatte from "./cream-latte.json";
import electrolyte from "./electrolyte.json";
import frappe from "./frappe.json";
import garnish from "./garnish.json";
import icedTea from "./iced-tea.json";
import jam from "./jam.json";
import matcha from "./matcha.json";
import milkshake from "./milkshake.json";
import puree from "./puree.json";
import rafCoffee from "./raf-coffee.json";
import sauce from "./sauce.json";
import sugarFree from "./sugar-free.json";
import sugarSyrup from "./sugar-syrup.json";
import tea from "./tea.json";
import topping from "./topping.json";
import vending from "./vending.json";

const skuSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  flavour: z.string().min(1),
  sku: z.string().nullable(),
  packGrams: z.number().positive().nullable(),
  gtin: z.string().regex(/^\d{8,14}$/).nullable(),
  ingredients: z.string().nullable(),
  allergens: z.string().nullable(),
  images: z.array(z.string().startsWith("/images/")),
}).strict();

const lineSchema = z.object({
  line: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  route: z.string().startsWith("/"),
  category: z.string(),
  pack: z.string().min(1),
  description: z.array(z.string()),
  dose: z.string().nullable(),
  prep: z.array(z.string()),
  servingsPerPack: z.string().nullable(),
  servingSize: z.string().nullable(),
  shelfLife: z.string().nullable(),
  faq: z.array(z.object({ q: z.string(), a: z.string() }).strict()),
  skus: z.array(skuSchema).min(1),
}).strict();

export type ProductLineContent = z.infer<typeof lineSchema>;
export type SkuContent = z.infer<typeof skuSchema>;

export const PRODUCT_LINES: readonly ProductLineContent[] = [addOns, atHome, chaiLatte, chocolate, colourCollection, cordial, creamLatte, electrolyte, frappe, garnish, icedTea, jam, matcha, milkshake, puree, rafCoffee, sauce, sugarFree, sugarSyrup, tea, topping, vending].map((data) => {
  const parsed = lineSchema.safeParse(data);
  if (!parsed.success) throw new Error(`Invalid product content for ${(data as { line?: string }).line}: ${parsed.error.message}`);
  const slugs = new Set(parsed.data.skus.map((sku) => sku.slug));
  if (slugs.size !== parsed.data.skus.length) throw new Error(`Duplicate SKU slug in ${parsed.data.line}`);
  return parsed.data;
});
