import fs from "node:fs";
import path from "node:path";
import { SKU_PAGES } from "@/lib/sku-pages";

/** One file for a purchasing team: supplier data and every specification of a line. Null until the file is built. */
export const linePackFile = (line: string) => `/files/lines/the-base-${line}.pdf`;
const linePack = (line: string) => (fs.existsSync(path.join(process.cwd(), "public", linePackFile(line))) ? linePackFile(line) : null);

/** Products with a PDF specification, grouped by line in catalogue order. */
export const SPEC_LINES = [...Map.groupBy(SKU_PAGES.filter((page) => page.specSheet), (page) => page.content.lineName)]
  .map(([name, pages]) => ({ name, pack: linePack(pages[0]!.content.line), sheets: pages.map((page) => ({ name: page.content.flavour, pack: page.content.pack, file: page.specSheet! })) }));

export const SPEC_COUNT = SPEC_LINES.reduce((sum, line) => sum + line.sheets.length, 0);
export const CATALOGUE_FILE = "/files/the-base-catalogue.pdf";
