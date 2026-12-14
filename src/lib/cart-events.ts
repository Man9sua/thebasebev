// Fired after an item lands in the paid cart; the side cart panel listens for it.
export const CART_ADDED_EVENT = "thebase:cart-added";
export type CartAddedDetail = { slug: string; flavor: string; name: string };
