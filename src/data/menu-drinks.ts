import { LINE_PAGES } from "@/data/line-pages";
import { getProduct } from "@/data/products";
import { SAMPLE_FLAVOURS } from "@/data/sample-flavours";
import { SIGNATURE_RECIPES } from "@/data/signature-recipes";
import { codeOf, kindOf, ouncesOf, toolsOf, type MenuDrink } from "@/lib/my-menu";
import { skuPagesForLine } from "@/lib/sku-pages";

/** One gram of the line's base in fils without VAT, from the first pack sold online. */
function gramPrice(line: string): number | null {
  const pack = skuPagesForLine(line).find((sku) => sku.sellable && sku.unitAmount !== null && sku.content.packGrams);
  return pack?.content.packGrams ? (pack.unitAmount ?? 0) / pack.content.packGrams : null;
}

// Every tested recipe of the line pages. A new recipe there appears in the menu builder by itself,
// with the equipment it needs read from its own method.
const TESTED: readonly MenuDrink[] = Object.entries(LINE_PAGES).filter(([line]) => SAMPLE_FLAVOURS[line]).flatMap(([line, page]) => {
  const price = gramPrice(line);
  return page.recipes.map((recipe) => {
    const id = `${line}-${recipe.name}`;
    return { id, code: codeOf(id), line: getProduct(line)!.name, name: recipe.name, serve: recipe.serve, rows: recipe.rows, method: recipe.method, tools: toolsOf(recipe), kind: kindOf(recipe.serve), ounces: ouncesOf(recipe.serve), gramPrice: price };
  });
});

// Signature drinks from the lab's recipe book come after the line recipes. A drink that is already
// on a line page under the same name is not repeated.
const SIGNATURE: readonly MenuDrink[] = SIGNATURE_RECIPES.filter((recipe) => !TESTED.some((drink) => drink.name === recipe.name)).map((recipe) => {
  const id = `signature-${recipe.name}`;
  return { id, code: codeOf(id), line: getProduct(recipe.line)!.name, name: recipe.name, serve: recipe.serve, rows: recipe.rows, method: recipe.method, tools: toolsOf(recipe), kind: kindOf(recipe.serve), ounces: ouncesOf(recipe.serve), gramPrice: recipe.also ? null : gramPrice(recipe.line), also: recipe.also?.map((line) => getProduct(line)!.name) };
});

export const MENU_DRINKS: readonly MenuDrink[] = [...TESTED, ...SIGNATURE];
