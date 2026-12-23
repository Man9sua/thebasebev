// Three ways to start, from the smallest first order to the biggest.
// 300 pouches of 500 g is the smallest run in a client's pack, 500 kg the smallest batch of a new flavour.
export const PACK_RUN = { pouches: 300, grams: 500 };
export const FLAVOUR_KG = 500;
const DAYS_IN_MONTH = 30;
// Half of the 18 months of shelf life: the rest is freight, storage and slow months.
const COMFORTABLE_MONTHS = 9;

export const BATCH_DRINKS = [
  { name: "Matcha, raf, iced tea", grams: 20 },
  { name: "Chai", grams: 25 },
  { name: "Milkshake", grams: 30 },
  { name: "Hot chocolate, frappe", grams: 35 },
] as const;

export function batchFor(outlets: number, cupsPerDay: number, doseGrams: number) {
  const perDay = Math.max(1, outlets) * Math.max(1, cupsPerDay);
  const run = (grams: number) => {
    const cups = Math.floor(grams / doseGrams);
    const days = Math.max(1, Math.round(cups / perDay));
    return { cups, days, months: days / DAYS_IN_MONTH };
  };
  const pack = run(PACK_RUN.pouches * PACK_RUN.grams);
  const flavour = run(FLAVOUR_KG * 1000);
  const advice = flavour.months <= COMFORTABLE_MONTHS ? "flavour" : pack.months <= COMFORTABLE_MONTHS ? "pack" : "ready";
  return { perDay, pack, flavour, advice } as const;
}

const IN_ENGLISH = { day: "{n} day", days: "{n} days", months: "{n} months" };
export function duration({ days, months }: { days: number; months: number }, words: typeof IN_ENGLISH = IN_ENGLISH) {
  const [text, value] = days < 60 ? [days === 1 ? words.day : words.days, days] : [words.months, Math.round(months)];
  return text.replace("{n}", String(value));
}
