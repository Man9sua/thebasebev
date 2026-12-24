import { LINE_PAGES } from "@/data/line-pages";
import { getProduct } from "@/data/products";
import { SAMPLE_FLAVOURS } from "@/data/sample-flavours";
import { codeOf, kindOf, ouncesOf, toolsOf, type MenuDrink } from "@/lib/my-menu";
import { withVat } from "@/lib/shop-payment";
import { skuPagesForLine } from "@/lib/sku-pages";

/** One gram of the line's base in fils with VAT, from the first pack sold online. */
function gramPrice(line: string): number | null {
  const pack = skuPagesForLine(line).find((sku) => sku.sellable && sku.unitAmount !== null && sku.content.packGrams);
  return pack?.content.packGrams ? withVat(pack.unitAmount ?? 0) / pack.content.packGrams : null;
}

// Every tested recipe of the line pages. A new recipe there appears in the menu builder by itself,
// with the equipment it needs read from its own method.
export const MENU_DRINKS: readonly MenuDrink[] = Object.entries(LINE_PAGES).filter(([line]) => SAMPLE_FLAVOURS[line]).flatMap(([line, page]) => {
  const price = gramPrice(line);
  return page.recipes.map((recipe) => {
    const id = `${line}-${recipe.name}`;
    return { id, code: codeOf(id), line: getProduct(line)!.name, name: recipe.name, serve: recipe.serve, rows: recipe.rows, method: recipe.method, tools: toolsOf(recipe), kind: kindOf(recipe.serve), ounces: ouncesOf(recipe.serve), gramPrice: price };
  });
});
