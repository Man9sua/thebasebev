// Prices on this site are the UAE price list. A market with its own distributor gets its prices from the
// distributor, so its pages leave out every sentence that names a sum in dirhams, and the delivery terms of the UAE with them.

// A sum in dirhams, or the UAE delivery promise that comes with the UAE price list.
const NAMES_DIRHAMS = /AED\s?\d|UAE delivery|delivery in the UAE/i;

/** The text without its sentences that name a sum in dirhams or the UAE delivery terms. */
export function dropUaePrices(text: string): string {
  return text.split(/(?<=[.!?])(?<!incl\.)(?<!ex\.)\s+(?=[A-Z])/).filter((sentence) => !NAMES_DIRHAMS.test(sentence)).join(" ").trim();
}

/** The same data with every text cleaned: a text left empty becomes undefined, and a list drops it. */
export function withoutUaePrices<T>(value: T): T {
  if (typeof value === "string") return (dropUaePrices(value) || undefined) as T;
  if (Array.isArray(value)) return value.map(withoutUaePrices).filter((item) => item !== undefined) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withoutUaePrices(item)])) as T;
  return value;
}
