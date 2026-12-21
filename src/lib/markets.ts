/**
 * Markets that are built as their own site instead of being rewritten onto the
 * UAE pages.
 *
 * It lives in its own module with no imports because next.config reads it, and
 * anything it pulls in is transpiled with it: the first version of this list
 * sat beside the contact table and broke the build by dragging the site facts
 * into the config.
 *
 * A market earns a place here by having content of its own, which today means
 * a distributor who answers its enquiries. Every entry multiplies the static
 * build by one more site, so the list is short on purpose. The contact table
 * is the other half of this pair, and a test keeps the two in step.
 */
export const SELF_RENDERED_MARKETS: readonly string[] = ["SA"];
