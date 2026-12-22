// What the Chocolate page says beyond the price list. Everything optional here
// stays hidden on the page until it is filled in, so an empty slot never ships.

export type ClientLogo = { name: string; src: string; width: number; height: number };
export type ClientReview = { quote: string; person: string; place: string; photo?: string };
export type LabFacts = { ingredients: string; contains: string; traces?: string };
export type ChocolateRecipe = {
  name: string;
  serve: string;
  rows: readonly (readonly [string, string])[];
  method: string;
  photo?: { src: string; alt: string; cutout?: boolean };
};

// Clients who agreed to be shown. Transparent background, six at most.
export const CLIENT_LOGOS: readonly ClientLogo[] = [];

// A real client, in their own words, with a number in the quote.
export const CLIENT_REVIEW: ClientReview | null = null;

// Copied from the lab's document, never written by hand.
export const LAB_FACTS: LabFacts | null = null;

// The two flavours sold online lead the grid under the name printed on the pack.
export const FEATURED_FLAVOURS = [
  { flavour: "Hot Chocolate", label: "Classic", note: "Medium sweet. Needs only milk" },
  { flavour: "Hot Chocolate No Sugar", label: "No Added Sugar", note: "Our most loved base. Takes any syrup" },
] as const;

export const FLAVOUR_GROUPS: readonly { title: string; flavours: readonly string[] }[] = [
  { title: "Chocolate", flavours: ["White Chocolate", "Ruby Chocolate", "Hot Chocolate Italian Thick", "Hot Chocolate Pudding"] },
  { title: "Sweet and nutty", flavours: ["Hot Chocolate Pistachio", "Hot Chocolate Peanut Butter", "Hot Chocolate Coconut", "Hot Chocolate Salted Caramel", "Hot Chocolate Toasted Marshmallow", "Hot Chocolate Red Velvet"] },
  { title: "Fruit and spice", flavours: ["Hot Chocolate Orange", "Hot Chocolate Raspberry", "Hot Chocolate Mint", "Hot Chocolate Gingerbread", "Hot Chocolate Masala Chai", "Hot Chocolate Spiced"] },
];

// Doses from our recipe cards. Photos show only once every recipe has its own.
export const CHOCOLATE_RECIPES: readonly ChocolateRecipe[] = [
  {
    name: "Hot Chocolate",
    serve: "Hot, 8 oz",
    rows: [["Classic base", "35 g"], ["Milk", "200 ml"], ["Marshmallows", "to finish"]],
    method: "Steam to 65 °C and froth.",
    photo: { src: "/images/glass-chocolate-480.webp", alt: "Hot chocolate with marshmallows", cutout: true },
  },
  {
    name: "Strawberry Choco Melt",
    serve: "Hot, 8 oz",
    rows: [["Classic base", "35 g"], ["Milk", "200 ml"], ["Strawberry purée", "20 g"], ["Vanilla syrup", "5 ml"]],
    method: "Purée and syrup go in the cup, steamed chocolate on top.",
  },
  {
    name: "Crème de Choco",
    serve: "Iced, 12 oz",
    rows: [["Classic base", "45 g"], ["Milk", "200 ml"], ["Coconut cream", "50 ml"], ["Ice", "100 g"], ["Sea salt", "a pinch"]],
    method: "Shake without ice, then pour over ice.",
  },
];
