// The menu builder: what a drink needs behind the bar, a balanced pick, and the menu as a link.
// Everything here is plain data in, plain data out, so the page and the tests read the same rules.
import { UAE_VAT_RATE_BPS } from "./uae-terms";

export type MenuDrink = {
  id: string;
  /** Four characters that stand for the drink in a shared link. */
  code: string;
  line: string;
  name: string;
  serve: string;
  rows: readonly (readonly [string, string])[];
  method: string;
  tools: readonly Tool[];
  kind: Kind;
  /** The cup the recipe was tested in, in ounces. Null when the recipe names no size. */
  ounces: number | null;
  /** Price of one gram of the base in fils, without VAT. Null when the line is not sold online. */
  gramPrice: number | null;
  /** Names of the other lines the recipe takes a base from. A drink of two bases needs samples of both. */
  also?: readonly string[];
};

export const TOOLS = [
  { id: "steam", letter: "s", name: "Steam wand" },
  { id: "espresso", letter: "e", name: "Espresso machine" },
  { id: "blender", letter: "b", name: "Blender" },
  { id: "shaker", letter: "k", name: "Shaker" },
  { id: "frother", letter: "f", name: "Hand frother or whisk" },
  { id: "pantry", letter: "p", name: "Syrups, purées, fresh fruit" },
] as const;
export type Tool = (typeof TOOLS)[number]["id"];
export type Kind = "hot" | "iced" | "blended";

// Milk, water, ice and espresso stand on every coffee bar, and a second base or a cold foam comes from us.
// Anything else in a recipe (a syrup, a purée, fruit, biscuits) has to be bought for it. A dusting or a pinch does not count.
const onEveryBar = (item: string) => /^(cold |hot |steamed )?milk$|^(hot |cold |sparkling |still )?water\b|^ice( cubes)?$|espresso|\bbase\b|cold foam/i.test(item);
/** What a recipe asks for beyond its base and what every bar has. The first line of a recipe is its base. */
export const extrasOf = (recipe: { rows: readonly (readonly [string, string])[] }): string[] =>
  recipe.rows.slice(1).filter(([item, dose]) => !onEveryBar(item) && !/dusting|pinch|to finish|to taste/i.test(dose)).map(([item]) => item);

/** Why a bar cannot make the drink, in the recipe's own words: a machine by its name, the pantry by what the recipe asks for. */
export const missingFor = (drink: Pick<MenuDrink, "tools" | "rows">, have: readonly Tool[]): string[] =>
  drink.tools.filter((tool) => !have.includes(tool)).flatMap((tool) => (tool === "pantry" ? extrasOf(drink) : [TOOLS.find((item) => item.id === tool)!.name])).map((item) => item.toLowerCase());

/** What the recipe needs besides a spoon, a cup and hot water. Read from the recipe's own words. */
export function toolsOf(recipe: { rows: readonly (readonly [string, string])[]; method: string }): Tool[] {
  const words = `${recipe.method} ${recipe.rows.map(([item]) => item).join(" ")}`.toLowerCase();
  const needs: Tool[] = [];
  if (/steam/.test(words)) needs.push("steam");
  if (/espresso/.test(words)) needs.push("espresso");
  if (/blend/.test(words)) needs.push("blender");
  if (/\bshak/.test(words)) needs.push("shaker");
  if (/whisk|foam/.test(words)) needs.push("frother");
  if (extrasOf(recipe).length) needs.push("pantry");
  return needs;
}

export const kindOf = (serve: string): Kind => (/blended/i.test(serve) ? "blended" : /iced/i.test(serve) ? "iced" : "hot");

/** A short, stable name for a link. It changes only when the drink is renamed. */
export function codeOf(id: string): string {
  let hash = 5381;
  for (const letter of id) hash = (hash * 33 + letter.charCodeAt(0)) % 1679616; // 36^4
  return hash.toString(36).padStart(4, "0");
}

export const canMake = (drink: MenuDrink, have: readonly Tool[]) => drink.tools.every((tool) => have.includes(tool));

export type Mood = "any" | "hot" | "cold";

/**
 * A menu of up to `size` drinks the bar can make. Hot and cold are mixed, and a product line
 * comes twice only when there is nothing else left: a short shelf, a wide menu.
 */
export function buildMenu(drinks: readonly MenuDrink[], have: readonly Tool[], mood: Mood = "any", size = 6, random: () => number = Math.random): string[] {
  const fits = (drink: MenuDrink) => canMake(drink, have) && (mood === "any" || (mood === "hot" ? drink.kind === "hot" : drink.kind !== "hot"));
  const pool = drinks.filter(fits).map((drink) => ({ drink, order: random() })).sort((a, b) => a.order - b.order).map(({ drink }) => drink);
  const picked: MenuDrink[] = [];
  const count = (test: (drink: MenuDrink) => boolean) => picked.filter(test).length;
  // First pass: a new line every time, and neither hot nor cold takes more than half of the menu.
  for (const drink of pool) {
    if (picked.length === size) break;
    const sameLine = count((item) => item.line === drink.line) > 0;
    const sameSide = count((item) => (item.kind === "hot") === (drink.kind === "hot"));
    if (!sameLine && (mood !== "any" || sameSide < Math.ceil(size / 2))) picked.push(drink);
  }
  for (const drink of pool) {
    if (picked.length === size) break;
    if (!picked.includes(drink)) picked.push(drink);
  }
  return drinks.filter((drink) => picked.includes(drink)).map((drink) => drink.id);
}

export const TEMPLATES = ["clean", "dark", "colour"] as const;
export type Template = (typeof TEMPLATES)[number];
export const COLOURS = ["#111111", "#e3141b", "#2f7d4f", "#2a4fb5", "#7a4a2b", "#6b3fa0"] as const;

export const SIZES = [8, 12, 16] as const;
/** size 0: every drink in the cup it was tested in. */
export type MenuState = { picked: readonly string[]; cafe: string; template: Template; colour: number; have: readonly Tool[]; size: number };
export const EMPTY_MENU: MenuState = { picked: [], cafe: "", template: "clean", colour: 0, have: TOOLS.map((tool) => tool.id), size: 0 };

/** The menu as the part of a link after #. The logo is not in it: a picture stays in the browser it was added in. */
export function writeMenu(state: MenuState, drinks: readonly MenuDrink[]): string {
  const params = new URLSearchParams();
  const codes = drinks.filter((drink) => state.picked.includes(drink.id)).map((drink) => drink.code);
  if (codes.length) params.set("d", codes.join("."));
  if (state.cafe.trim()) params.set("n", state.cafe.trim());
  if (state.template !== "clean") params.set("t", state.template);
  if (state.colour) params.set("c", String(state.colour));
  if (state.size) params.set("z", String(state.size));
  if (state.have.length < TOOLS.length) params.set("e", TOOLS.filter((tool) => state.have.includes(tool.id)).map((tool) => tool.letter).join("") || "0");
  return params.toString();
}

/** Anything a link carries is checked against what the page knows; the rest is dropped. */
export function readMenu(hash: string, drinks: readonly MenuDrink[]): MenuState {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const codes = (params.get("d") ?? "").split(".");
  const template = TEMPLATES.find((item) => item === params.get("t")) ?? "clean";
  const colour = Number(params.get("c"));
  const letters = params.get("e");
  return {
    picked: drinks.filter((drink) => codes.includes(drink.code)).map((drink) => drink.id),
    cafe: (params.get("n") ?? "").slice(0, 60),
    template,
    colour: Number.isInteger(colour) && colour > 0 && colour < COLOURS.length ? colour : 0,
    have: letters === null ? EMPTY_MENU.have : TOOLS.filter((tool) => letters.includes(tool.letter)).map((tool) => tool.id),
    size: SIZES.find((size) => size === Number(params.get("z"))) ?? 0,
  };
}

/** One drink of a kind the bar can make. Asked again, it gives the next one, so every press shows something new. */
export function nextDrink(drinks: readonly MenuDrink[], have: readonly Tool[], kind: Kind, current: string | null, random: () => number = Math.random): string | null {
  const fits = drinks.filter((drink) => drink.kind === kind && canMake(drink, have));
  if (!fits.length) return null;
  const now = fits.findIndex((drink) => drink.id === current);
  return fits[now < 0 ? Math.floor(random() * fits.length) : (now + 1) % fits.length].id;
}

export const ouncesOf = (serve: string): number | null => { const found = /(\d+) oz/.exec(serve); return found ? Number(found[1]) : null; };

/** "200 ml" for a cup one and a half times larger is "300 ml". Grams round to whole grams, millilitres to 5. Words stay as they are. */
export function scaleDose(dose: string, factor: number): string {
  const found = /^(\d+(?:\.\d+)?)(?:–(\d+(?:\.\d+)?))? (g|ml)$/.exec(dose);
  if (!found || factor === 1) return dose;
  const round = (value: number) => (found[3] === "ml" && value * factor >= 40 ? Math.round((value * factor) / 5) * 5 : Math.max(1, Math.round(value * factor)));
  return `${round(Number(found[1]))}${found[2] ? `–${round(Number(found[2]))}` : ""} ${found[3]}`;
}

/** The drink in the chosen cup. A recipe with no cup size, or already in that cup, comes back as tested. */
export function inCup(drink: MenuDrink, size: number): { serve: string; rows: readonly (readonly [string, string])[]; scaled: boolean } {
  if (!size || !drink.ounces || drink.ounces === size) return { serve: drink.serve, rows: drink.rows, scaled: false };
  const factor = size / drink.ounces;
  return { serve: drink.serve.replace(`${drink.ounces} oz`, `${size} oz`), rows: drink.rows.map(([item, dose]) => [item, scaleDose(dose, factor)] as const), scaled: true };
}

/** What the base in one cup costs, in fils without VAT. The first line of a recipe is its base. */
export function baseCost(drink: MenuDrink, size: number): number | null {
  const grams = /^(\d+(?:\.\d+)?) g$/.exec(inCup(drink, size).rows[0]?.[1] ?? "");
  return grams && drink.gramPrice ? Math.round(Number(grams[1]) * drink.gramPrice) : null;
}

/** The same serving with VAT, rounded half up to the fils as the checkout rounds it. */
export const withVatFils = (fils: number) => fils + Math.round((fils * UAE_VAT_RATE_BPS) / 10_000);

/** "AED 1.78 ex VAT (AED 1.87 incl. VAT)": the base in a cup as the bar counts it, then as it pays. */
export function costLabel(fils: number): string {
  const money = (amount: number) => `AED\u00a0${(amount / 100).toFixed(2)}`;
  return `${money(fils)} ex VAT (${money(withVatFils(fils))} incl. VAT)`;
}
