import { LINE_PAGES } from "@/data/line-pages";
import { getProduct } from "@/data/products";
import { SAMPLE_FLAVOURS } from "@/data/sample-flavours";
import { MyMenu, type MenuDrink } from "./MyMenu";

// Every tested recipe of the line pages. A new recipe there appears here by itself.
const DRINKS: readonly MenuDrink[] = Object.entries(LINE_PAGES).filter(([line]) => SAMPLE_FLAVOURS[line]).flatMap(([line, page]) =>
  page.recipes.map((recipe) => ({ id: `${line}-${recipe.name}`, line: getProduct(line)!.name, name: recipe.name, serve: recipe.serve, rows: recipe.rows, method: recipe.method })));

export function MyMenuPage() {
  return <MyMenu drinks={DRINKS} />;
}
