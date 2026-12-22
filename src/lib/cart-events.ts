// Fired after an item lands in the paid cart; the side cart panel listens for it.
export const CART_ADDED_EVENT = "thebase:cart-added";
export type CartAddedDetail = { slug: string; flavor: string; name: string };

// Fired by the header's cart button; the shop page opens its drawer on it. It was
// written out as a string in both places, where one typo would stop the cart
// opening with nothing to show for it.
export const OPEN_CART_EVENT = "thebase:open-cart";
