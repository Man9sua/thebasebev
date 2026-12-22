import skuFronts from "@/data/sku-fronts.json";

/** The flavour's own 400 px pack front, or null while it has no photo. */
export function skuFront(slug: string, flavor?: string): string | null {
  return (skuFronts as Record<string, string>)[`${slug}|${flavor ?? ""}`] ?? null;
}
