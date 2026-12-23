import { getProducts } from "@/data/products";

export type SampleLine = { slug: string; name: string };

/** The lines samples are actually asked for, in the order the chips read best. */
export const SAMPLE_LINE_SLUGS = [
  "chocolate",
  "matcha",
  "raf-coffee",
  "chai-latte",
  "cream-latte",
  "frappe",
  "iced-tea",
  "milkshake",
  "sugar-free",
] as const;

/**
 * getProducts drops a slug it does not know, so a typo here would quietly
 * remove a chip rather than fail. sample-request.test.ts counts them.
 */
export const SAMPLE_LINES: readonly SampleLine[] = getProducts(SAMPLE_LINE_SLUGS).map(
  (product) => ({ slug: product.slug, name: product.name }),
);

/**
 * The lead pipeline carries one message per form: toTildaLeadPayload sends the
 * first non-empty `text` it finds and nothing else, so the chosen lines and the
 * visitor's own note have to arrive as a single string or one of them is lost.
 */
export function composeSampleMessage(
  lines: readonly SampleLine[],
  picked: readonly string[],
  note: string,
): string {
  const names = lines.filter((line) => picked.includes(line.slug)).map((line) => line.name);
  const header = names.length > 0 ? `Lines: ${names.join(", ")}` : "";

  return [header, note.trim()].filter(Boolean).join("\n");
}
