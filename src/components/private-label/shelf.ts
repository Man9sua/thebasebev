import { LINE_PAGES } from "@/data/line-pages";

// Real recipes from the line pages, made from one flavour of each base.
const drinks = (line: string, count = 3) => LINE_PAGES[line].recipes.slice(0, count).map((recipe) => recipe.name);
export const SHELF = [
  { pack: "Chocolate Classic", line: "chocolate", drinks: drinks("chocolate") },
  { pack: "Matcha Classic", line: "matcha", drinks: drinks("matcha", 2) },
  { pack: "Iced Tea Lemon", line: "iced-tea", drinks: drinks("iced-tea") },
] as const;
export const SHELF_DRINKS = SHELF.reduce((sum, item) => sum + item.drinks.length, 0);
