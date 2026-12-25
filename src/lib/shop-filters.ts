// What the shop is showing, kept in the address. A buyer who filters to Matcha,
// opens a product and presses Back used to land on the whole catalogue again,
// and a filtered shop could not be sent to a colleague.

export type ShopFilters = Readonly<{ search: string; line: string; type: string; pack: string; need: string; allFlavours: boolean }>;
export type ShopFilterChoices = Readonly<{ lines: readonly string[]; types: readonly string[]; packs: readonly string[]; needs: readonly string[] }>;

export const NO_SHOP_FILTERS: ShopFilters = Object.freeze({ search: "", line: "all", type: "all", pack: "all", need: "all", allFlavours: false });
export const SHOP_SEARCH_MAX = 80;

const OWN_PARAMS = ["search", "line", "type", "pack", "need", "view"] as const;

const known = (value: string | null, choices: readonly string[]) => (value !== null && choices.includes(value) ? value : "all");

/** Filters from an address. Anything the shop does not have is ignored, so an old or mistyped link shows the catalogue, not an empty page. */
export function readShopFilters(search: string, choices: ShopFilterChoices): ShopFilters {
  const params = new URLSearchParams(search);
  return {
    search: (params.get("search") ?? "").slice(0, SHOP_SEARCH_MAX),
    line: known(params.get("line"), choices.lines),
    type: known(params.get("type"), choices.types),
    pack: known(params.get("pack"), choices.packs),
    need: known(params.get("need"), choices.needs),
    allFlavours: params.get("view") === "flavours",
  };
}

/** The address for these filters. Parameters that are not ours (a campaign tag, cart=open) stay where they were. */
export function shopFilterSearch(filters: ShopFilters, current = ""): string {
  const params = new URLSearchParams(current);
  for (const name of OWN_PARAMS) params.delete(name);
  const search = filters.search.trim();
  if (search) params.set("search", search.slice(0, SHOP_SEARCH_MAX));
  if (filters.line !== "all") params.set("line", filters.line);
  if (filters.type !== "all") params.set("type", filters.type);
  if (filters.pack !== "all") params.set("pack", filters.pack);
  if (filters.need !== "all") params.set("need", filters.need);
  if (filters.allFlavours && filters.line === "all") params.set("view", "flavours");
  const text = params.toString();
  return text ? `?${text}` : "";
}

export function hasShopFilters(filters: ShopFilters) {
  return shopFilterSearch(filters) !== "";
}
