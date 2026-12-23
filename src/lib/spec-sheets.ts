import { SKU_PAGES } from "@/lib/sku-pages";

/** Products with a PDF specification, grouped by line in catalogue order. */
export const SPEC_LINES = [...Map.groupBy(SKU_PAGES.filter((page) => page.specSheet), (page) => page.content.lineName)]
  .map(([name, pages]) => ({ name, sheets: pages.map((page) => ({ name: page.content.flavour, pack: page.content.pack, file: page.specSheet! })) }));

export const SPEC_COUNT = SPEC_LINES.reduce((sum, line) => sum + line.sheets.length, 0);
export const CATALOGUE_FILE = "/files/the-base-catalogue.pdf";
