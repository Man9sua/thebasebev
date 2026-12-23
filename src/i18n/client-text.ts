// Words of client components that translated pages pass in as props. They live outside the
// "use client" files because a server component cannot read values exported from one.
export const CART_PANEL_TEXT = {
  title: "Added to cart", close: "Close", vat: "incl. VAT", item: "{n} item in cart", items: "{n} items in cart",
  left: "{sum} to free delivery", free: "Free delivery on this order", progress: "Towards free delivery", checkout: "Checkout", more: "Continue shopping",
};

export const FIELD_ERROR_TEXT = {
  empty: "Please fill in this field.", choose: "Choose {name}.", enter: "Enter your {name}.", tick: "Please tick this box to continue.",
  email: "Enter a valid email address.", format: "Please check the format.", short: "This is too short.", other: "Please check this field.",
};

// The numbers come from src/lib/carton.ts.
export const PACK_AMOUNT_TEXT = {
  title: "Ready amounts", pouch: "1 pouch", pack: "1 pack", half: "Half box, {n}", box: "Box, {n}", pallet: "Pallet, {n}",
  pouches: "{n} pouches", packs: "{n} packs", total: "{packs}: {sum} incl. VAT", free: "free delivery",
  quote: "{packs}. We count a pallet together with delivery and send you the price.", ask: "Get a pallet price",
};
