export type GlossaryCategory = "ingredients" | "tech" | "business";

const CATEGORY_LABELS: Record<GlossaryCategory, string> = {
  ingredients: "Ingredients & bases",
  tech: "Beverage tech",
  business: "HoReCa & business",
};

export function categoryLabel(category: GlossaryCategory) {
  return CATEGORY_LABELS[category];
}
