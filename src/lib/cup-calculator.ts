/** A flavour as the cup calculator on a line page sees it: pack price without VAT per cup. */
export type CalculatorFlavour = { label: string; cupFils: number; cups: number };

const VAT = 1.05;
export const plural = (word: string) => (/(?:ch|sh|s|x)$/.test(word) ? `${word}es` : `${word}s`);
export const capital = (word: string) => `${word[0].toUpperCase()}${word.slice(1)}`;

/** What one flavour costs a café per cup, per month and against its own menu price.
    Pack prices are without VAT; the menu price a guest pays in the UAE includes it. */
export function cupMath(flavour: CalculatorFlavour, cupsPerDay: number, menuPriceAed: number) {
  const month = Math.max(0, Math.round(cupsPerDay)) * 30;
  const menuFils = Math.round((Math.max(0, menuPriceAed) * 100) / VAT);
  return {
    month: flavour.cupFils * month,
    packs: Math.ceil(month / flavour.cups),
    share: menuFils > 0 ? Math.round((flavour.cupFils / menuFils) * 100) : null,
  };
}

