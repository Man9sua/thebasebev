// Three ways to start, from the smallest first order to the biggest.
// 300 pouches is the smallest run in a client's pack, whatever the pouch holds. 500 kg is the smallest batch of a new flavour.
export const PACK_POUCHES = 300;
// Pouch and doypack sizes from the "Your pack" table, in grams.
export const PACK_SIZES = [50, 100, 150, 500, 750, 1000] as const;
export const DEFAULT_PACK_GRAMS = 500;
export const FLAVOUR_KG = 500;
const DAYS_IN_MONTH = 365 / 12;
// Half of the 18 months of shelf life: the rest is freight, storage and slow months.
const COMFORTABLE_MONTHS = 9;

export const BATCH_DRINKS = [
  { name: "Matcha, raf, iced tea", grams: 20 },
  { name: "Chai", grams: 25 },
  { name: "Milkshake", grams: 30 },
  { name: "Hot chocolate, frappe", grams: 35 },
] as const;

/** "500 g", "1 kg": how a pack size is written in the table and in the calculator. */
export const packLabel = (grams: number) => (grams >= 1000 ? `${grams / 1000} kg` : `${grams} g`);

export function batchFor(outlets: number, cupsPerDay: number, doseGrams: number, packGrams: number = DEFAULT_PACK_GRAMS) {
  const perDay = Math.max(1, outlets) * Math.max(1, cupsPerDay);
  // Days = grams in the order / (outlets x cups a day in one outlet x dose in grams).
  const run = (grams: number) => {
    const days = grams / (perDay * doseGrams);
    return { kg: grams / 1000, cups: Math.floor(grams / doseGrams), days, months: days / DAYS_IN_MONTH };
  };
  const pack = run(PACK_POUCHES * packGrams);
  const flavour = run(FLAVOUR_KG * 1000);
  const advice = flavour.months <= COMFORTABLE_MONTHS ? "flavour" : pack.months <= COMFORTABLE_MONTHS ? "pack" : "ready";
  return { perDay, pack, flavour, advice } as const;
}

const IN_ENGLISH = { day: "{n} day", days: "{n} days", months: "{n} months" };
// Under two months the answer is in whole days. From there it is in months, to one decimal while the decimal still matters.
export function duration({ days, months }: { days: number; months: number }, words: typeof IN_ENGLISH = IN_ENGLISH) {
  if (days < 60) {
    const whole = Math.max(1, Math.round(days));
    return (whole === 1 ? words.day : words.days).replace("{n}", String(whole));
  }
  return words.months.replace("{n}", String(months < 10 ? Math.round(months * 10) / 10 : Math.round(months)));
}
