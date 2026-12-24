import { LINE_PAGES } from "@/data/line-pages";
import { getProduct } from "@/data/products";
import { SAMPLE_FLAVOURS } from "@/data/sample-flavours";
import { codeOf, kindOf, toolsOf, type MenuDrink } from "@/lib/my-menu";

// Every tested recipe of the line pages. A new recipe there appears in the menu builder by itself,
// with the equipment it needs read from its own method.
export const MENU_DRINKS: readonly MenuDrink[] = Object.entries(LINE_PAGES).filter(([line]) => SAMPLE_FLAVOURS[line]).flatMap(([line, page]) =>
  page.recipes.map((recipe) => {
    const id = `${line}-${recipe.name}`;
    return { id, code: codeOf(id), line: getProduct(line)!.name, name: recipe.name, serve: recipe.serve, rows: recipe.rows, method: recipe.method, tools: toolsOf(recipe), kind: kindOf(recipe.serve) };
  }));
