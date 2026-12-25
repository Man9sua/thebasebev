// Reading numbers the way a customer in the UAE types them. Kept apart from the
// forms and the calculator because both parse the same input and neither should
// pull the other's data into its bundle.

// An Arabic or Persian keyboard sends ٠١٢ or ۰۱۲, and a Japanese or Korean one
// in full-width mode sends １２. None of them match \d.
const OTHER_DIGITS = /[\u0660-\u0669\u06F0-\u06F9\uFF10-\uFF19]/g;

export function asciiDigits(value: string) {
  return value.replace(OTHER_DIGITS, char => {
    const code = char.charCodeAt(0);
    return String(code - (code >= 0xff10 ? 0xff10 : code < 0x06f0 ? 0x0660 : 0x06f0));
  });
}

/** What a quantity field keeps of what was typed: ASCII digits, or null when it is not a whole number. */
export function typedQuantity(value: string): string | null {
  const digits = asciiDigits(value.trim());
  return /^\d*$/.test(digits) ? digits : null;
}

// Spaces of every width, the Arabic thousands separator and the apostrophe some
// keyboards group with: all of them only ever separate thousands here.
const GROUPING = /[\s\u00a0\u066c']/g;
const THOUSANDS = /^[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/;
const DECIMAL = /^\d*\.?\d+$/;

// "1,200" is twelve hundred to a café here, not 1.2 — but "0,125" is an eighth,
// because grouping a bare zero into thousands would mean nothing.
export function parseAmount(value: string): number | null {
  const cleaned = asciiDigits(value).replace(GROUPING, "");
  if (!cleaned) return null;
  const normalised = THOUSANDS.test(cleaned) ? cleaned.replace(/,/g, "") : cleaned.replace(",", ".");
  if (!DECIMAL.test(normalised)) return null;
  const parsed = Number.parseFloat(normalised);
  return Number.isFinite(parsed) ? parsed : null;
}
