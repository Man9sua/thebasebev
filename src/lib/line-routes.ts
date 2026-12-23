import moved from "../data/line-routes.json";

// Two lines got a new name after launch. The slug stays in orders, stock and prices;
// the address follows the name on the pack. Old addresses are in src/data/retired-routes.json.
const ROUTES: Readonly<Record<string, string>> = moved;
const SLUGS = new Map(Object.entries(ROUTES).map(([slug, route]) => [route, slug]));

/** "topping" lives at /cold-foam. Every other line lives at its own slug. */
export const lineRoute = (slug: string) => ROUTES[slug] ?? `/${slug}`;

/** The line behind an address: /cold-foam is "topping". */
export const lineSlug = (route: string) => SLUGS.get(route) ?? route.slice(1);
