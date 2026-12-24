// Sums for a chain: volume, logistics, money, a wrong dose, a test and the days before a launch.
export const DAYS_IN_MONTH = 30;
export const TEST_DAYS = 28;
const PACK_GRAMS = 500;

export type ChainBase = { id: string; name: string; line: string; flavour: string; grams: number; packPrice: number };
type Logistics = { packsInCarton: number; cartonsOnPallet: number };

export function planChain(base: Pick<ChainBase, "packPrice">, input: { outlets: number; cups: number; grams: number; extraGrams: number; currentCost: number }, { packsInCarton, cartonsOnPallet }: Logistics) {
  const cupsMonth = input.outlets * input.cups * DAYS_IN_MONTH;
  const packs = Math.ceil((cupsMonth * input.grams) / PACK_GRAMS);
  const cartons = Math.ceil(packs / packsInCarton);
  const perGram = base.packPrice / PACK_GRAMS;
  const perCup = perGram * input.grams;
  return {
    cupsMonth,
    kilos: (cupsMonth * input.grams) / 1000,
    packs,
    cartons,
    pallets: cartons / cartonsOnPallet,
    perCup,
    budget: packs * base.packPrice,
    wrongDose: cupsMonth * input.extraGrams * perGram,
    saving: input.currentCost > 0 ? (input.currentCost - perCup) * cupsMonth : null,
  };
}

export const testPacks = (outlets: number, cups: number, grams: number) => Math.ceil((outlets * cups * TEST_DAYS * grams) / PACK_GRAMS);

// Days before the first cup is sold in every outlet. Production takes from 15 days after the approved sample, the rest is the usual order of work.
export const LAUNCH_STEPS = [
  { days: 91, title: "Send the menu", text: "Best sellers, weak drinks, outlets and the cost per cup you want." },
  { days: 84, title: "Taste and choose", text: "Menu, operations, purchasing and quality taste together, so nobody says no later." },
  { days: 70, title: "Start the test", text: "Two outlets, four weeks. Write down before the start what result is a yes." },
  { days: 42, title: "Decide", text: "Compare sales, time, taste and cost with the numbers you wrote down." },
  { days: 35, title: "Place the order", text: "Production takes from 15 days after the sample is approved, then delivery to your warehouse." },
  { days: 14, title: "Train the outlets", text: "Recipe cards at the bar, a tasting for each shift, the base on the shelf." },
  { days: 0, title: "Start everywhere", text: "One recipe, one dose and one date for the whole chain." },
] as const;

export function stepDate(launch: string, days: number): Date | null {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(launch) ? new Date(`${launch}T00:00:00Z`) : null;
  if (!date || Number.isNaN(date.getTime())) return null;
  date.setUTCDate(date.getUTCDate() - days);
  return date;
}
