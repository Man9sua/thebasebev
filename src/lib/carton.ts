import { SITE_FACTS } from "@/content/site-facts";

// How packs travel. Numbers come from the warehouse; a pack without a confirmed number has no box here.
export type Carton = { unit: "pouch" | "pack"; box: number; half?: number; pallet?: number };

const { cartons, pouchesPerCarton } = SITE_FACTS.pallet;
const POUCH_500: Carton = { unit: "pouch", box: pouchesPerCarton, half: pouchesPerCarton / 2, pallet: cartons * pouchesPerCarton };

const CARTONS: Readonly<Record<string, Carton>> = {
  ...Object.fromEntries([
    "matcha", "chocolate", "chai-latte", "raf-coffee", "cream-latte", "frappe", "milkshake", "iced-tea",
    "cordial", "topping", "jam", "sugar-syrup", "vending",
  ].map((line) => [line, POUCH_500])),
  tea: { unit: "pack", box: 10 },
  "sugar-free": { unit: "pack", box: 10 },
  garnish: { unit: "pouch", box: 10 },
  "at-home": { unit: "pouch", box: 50 },
};

export const cartonFor = (line: string): Carton | null => CARTONS[line] ?? null;

/** A pallet is priced with freight by the sales team, so it is asked for, not paid by card. */
export const isPallet = (line: string, quantity: number) => {
  const pallet = cartonFor(line)?.pallet;
  return pallet !== undefined && quantity >= pallet;
};

/** "2 boxes" when the quantity fills whole boxes, otherwise null. */
export function wholeBoxes(line: string, quantity: number): string | null {
  const box = cartonFor(line)?.box;
  if (!box || quantity < box || quantity % box) return null;
  const count = quantity / box;
  return `${count} ${count === 1 ? "box" : "boxes"}`;
}

/** Ready amounts to pick from: one pack, half a box, a box, a pallet. */
export function amountsFor(line: string): { value: number; label: string }[] {
  const carton = cartonFor(line);
  if (!carton) return [];
  return [
    { value: 1, label: `1 ${carton.unit}` },
    ...(carton.half ? [{ value: carton.half, label: `Half box, ${carton.half}` }] : []),
    { value: carton.box, label: `Box, ${carton.box}` },
    ...(carton.pallet ? [{ value: carton.pallet, label: `Pallet, ${carton.pallet.toLocaleString("en-US")}` }] : []),
  ];
}
