import selfRenderedMarkets from "../data/self-rendered-markets.json";

/**
 * Markets that are built as their own site instead of being rewritten onto the
 * UAE pages.
 *
 * The list is data rather than code because three different readers need it:
 * the app, next.config, and the .mjs audit scripts, which cannot import
 * TypeScript. A second copy in any of them would drift, and the drift is
 * silent until a market quietly stops being built.
 *
 * A market earns a place by having content of its own, which today means a
 * distributor who answers its enquiries. Every entry multiplies the static
 * build by one more site, so the list is short on purpose; a test keeps it in
 * step with the contact table.
 */
export const SELF_RENDERED_MARKETS: readonly string[] = selfRenderedMarkets;
