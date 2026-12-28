import type { BlogPost } from "./blog";

// How a post looks in the blog. Drink posts show a drink, business posts are
// text only: a glass of karak says nothing about customs in Uzbekistan.
export type BlogSection = "drinks" | "business";
export type DrinkArt = { line: string; glass: string; width: number; height: number; tint: string };
export type BlogArt =
  | { kind: "photo"; src: string; width: number; height: number; alt: string }
  | ({ kind: "drink" } & DrinkArt);

// The topic decides the section. These few posts sit in the other one.
const SECTION_OVERRIDES: Readonly<Record<string, BlogSection>> = {
  tbd89f3bc2: "drinks", // Matcha: pure powder or base
  tb900f0681: "drinks", // Caffeine free drinks
  tbf388e5d8: "drinks", // Ramadan drinks menu
  tbc1dc2c25: "drinks", // Gulf winter menu
  t9hu3f5sc1: "business",
  oyyu1yzg51: "business",
  "4yz7sltlh1": "business",
  "4il1j7j341": "business",
  "2gm1lf3b91": "business",
  edh081ze31: "business",
  eljzud0n91: "business",
  "501pcdanj1": "business",
};

// The line glasses cropped to the glass itself, so the base meets the floor.
const GLASS_SIZES: Readonly<Record<string, readonly [number, number]>> = {
  "cream-latte": [306, 908],
  "vending": [466, 698],
  "topping": [385, 763],
  "raf-coffee": [326, 601],
  "chocolate": [415, 643],
  "matcha": [401, 638],
  "jam": [389, 560],
  "cordial": [408, 855],
  "chai-latte": [381, 624],
  "milkshake": [346, 746],
  "frappe": [385, 762],
  "iced-tea": [423, 791],
};

// First match wins, so a flavour with its own glass comes before its line.
const GLASS_RULES: readonly (readonly [RegExp, string, string])[] = [
  [/dirty chai|spanish latte|fruit latte|ube|butterfly pea/i, "cream-latte", "Latte"],
  [/coconut|avocado|yogurt/i, "vending", "Milk drinks"],
  [/iced chocolate|salted caramel|tiramisu/i, "topping", "Iced & caramel"],
  // Hojicha drinks borrow the warm RAF glass but are not RAF: label them by the tea.
  [/hojicha/i, "raf-coffee", "Hojicha"],
  [/banana|pistachio|raf coffee/i, "raf-coffee", "Raf Coffee"],
  [/chocolate|cocoa|winter menu/i, "chocolate", "Chocolate"],
  [/matcha|trends/i, "matcha", "Matcha"],
  [/fruit tea/i, "jam", "Fruit tea"],
  [/mocktail|mojito|caffeine free/i, "cordial", "Cordial"],
  [/karak|chai|date latte/i, "chai-latte", "Chai Latte"],
  [/milkshake|shake/i, "milkshake", "Milkshake"],
  [/frappe|cookie/i, "frappe", "Frappe"],
  [/iced tea|ramadan|veganuary/i, "iced-tea", "Iced Tea"],
];

const TINT_RULES: readonly (readonly [RegExp, string])[] = [
  [/strawberry/i, "#f3b6b8"],
  [/cherry/i, "#d98f97"],
  [/orange|fruit latte/i, "#f5c288"],
  [/saffron|banana|trends/i, "#f2d57e"],
  [/pistachio|avocado/i, "#c9d8a4"],
  [/ube/i, "#cdb9e2"],
  [/butterfly pea/i, "#b4c6ea"],
  [/coconut/i, "#cfe3e4"],
  [/hojicha|date|raf coffee/i, "#dcb48f"],
  [/salted caramel|tiramisu/i, "#edc79a"],
  [/layered|flavoured matcha/i, "#f0c3cb"],
  [/matcha/i, "#c5dcae"],
  [/mocktail|mojito/i, "#bfe0cd"],
  [/fruit tea/i, "#e9b3bd"],
  [/iced karak|spanish/i, "#c4d9e2"],
  [/karak|chai/i, "#ecc296"],
  [/milkshake/i, "#d6e6ee"],
  [/cookie/i, "#c3d6e4"],
  [/veganuary/i, "#d3e0b4"],
  [/ramadan|caffeine free/i, "#b9c3dd"],
  [/chocolate|cocoa|winter/i, "#dcc0ab"],
];

const sectionOf = (post: Pick<BlogPost, "uid" | "topic">): BlogSection =>
  SECTION_OVERRIDES[post.uid] ?? (post.topic.id === "product" ? "drinks" : "business");

function drinkArt(title: string): DrinkArt {
  const [, glass, line] = GLASS_RULES.find(([words]) => words.test(title)) ?? [null, "cream-latte", "Drinks"];
  const tint = TINT_RULES.find(([words]) => words.test(title))?.[1] ?? "#e6d8c6";
  const [width, height] = GLASS_SIZES[glass];
  return { line, width, height, glass: `/images/blog/glass/${glass}.webp`, tint };
}

// A shared line picture is a stand-in. As soon as a post gets a cover of its
// own, that photo replaces the glass everywhere without touching this file.
const STAND_IN = /^\/images\/(?:hero|glass)-/;
const PACK_COVERS = new Set(["tbd4b1406d"]); // Ube latte: the cover is a tin

export function blogLook(post: Pick<BlogPost, "uid" | "topic" | "title" | "cover" | "card">): { section: BlogSection; label: string; art: BlogArt | null } {
  const section = sectionOf(post);
  const ownPhoto = post.cover && !STAND_IN.test(post.cover.src) && !PACK_COVERS.has(post.uid) ? post.cover : null;
  const art: BlogArt | null = ownPhoto
    ? { kind: "photo", src: ownPhoto.src, width: ownPhoto.width ?? 1200, height: ownPhoto.height ?? 1500, alt: ownPhoto.alt }
    : section === "drinks" ? { kind: "drink", ...drinkArt(post.title) } : null;
  return { section, label: section === "drinks" ? drinkArt(post.title).line : post.topic.label, art };
}
