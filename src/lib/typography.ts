// Keeps a number and its unit on one line: "500 g" never breaks between 500 and g.
const UNIT = /(\d)[  ](g|kg|ml|l|oz|cups?|days?|months?|sec|min|°C|units?)\b/g;

export function keepUnits(text: string): string {
  return text.replace(UNIT, "$1 $2");
}
