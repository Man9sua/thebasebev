// A flavour without its own lab table borrows the table of its line, labelled
// as the line's. That is only honest when the two are dosed alike: Matcha
// Hojicha is 5 g of tea in a cup and the Matcha line's table is for 20 g of
// sweet latte base, with sugar the hojicha does not contain.

const LEADING_DOSE = /^\s*(\d+(?:\.\d+)?)\s*(g|ml)\b/i;
const QUANTITY = /(\d+(?:\.\d+)?)\s*(g|ml)\b/i;

/** Whether the line's nutrition table can stand in for a flavour dosed like this. */
export function lineNutritionFits(dose: string | null | undefined, caption: string): boolean {
  const own = LEADING_DOSE.exec(dose ?? "");
  const line = QUANTITY.exec(caption);
  // No dose to compare, or a table per 100 g, which describes any amount.
  if (!own || !line || (line[1] === "100" && line[2].toLowerCase() === "g")) return true;
  return Number(own[1]) === Number(line[1]) && own[2].toLowerCase() === line[2].toLowerCase();
}
