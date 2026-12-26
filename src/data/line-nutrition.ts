export type NutritionRow = {
  label: string;
  value: string;
  dv?: string;
  desktopOnly?: boolean;
};

export type NutritionSet = {
  name: string;
  caption: string;
  mobileCaption: string;
  rows: NutritionRow[];
  note?: string;
};
import data from "../../content/line-nutrition.json";

// Nutrition per line, shown in "Inside the pack" on the line page and as the fallback on SKU pages.
export const LINE_NUTRITION: Readonly<Record<string, NutritionSet[]>> = data as Record<string, NutritionSet[]>;
