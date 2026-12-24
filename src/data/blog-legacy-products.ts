import type { BlogProductRef } from "@/data/blog";

// Posts imported from the old site live only in blog-content.json, which the
// publishing workflow rebuilds, so their products are kept here by post uid.
// Two exact catalogue products per post, picked by what the post is about.
const ref = (line: string, flavor: string): BlogProductRef => ({ slug: line, flavor });
const FLAGSHIP = ref("chocolate", "Hot Chocolate No Sugar");
const KARAK = ref("chai-latte", "Karak");
const MATCHA = ref("matcha", "Classic");

export const LEGACY_BLOG_PRODUCTS: Readonly<Record<string, readonly BlogProductRef[]>> = {
  ybiotcu9u1: [ref("matcha", "Pure"), MATCHA],
  npt03s0tk1: [FLAGSHIP, KARAK],
  "41vzdz3fe1": [ref("raf-coffee", "Vanilla"), ref("raf-coffee", "Spanish Peach")],
  hclad45n81: [ref("cream-latte", "Vanilla Sky"), FLAGSHIP],
  t9hu3f5sc1: [ref("tea", "Black"), ref("tea", "Jasmine")],
  k41tekps91: [ref("raf-coffee", "Vanilla"), ref("chocolate", "Hot Chocolate")],
  oyyu1yzg51: [ref("iced-tea", "Peach"), ref("iced-tea", "Lemon")],
  mlnjd0nkc1: [ref("milkshake", "Vanilla"), ref("milkshake", "Strawberry")],
  "4yz7sltlh1": [ref("chocolate", "Hot Chocolate"), FLAGSHIP],
  "4il1j7j341": [MATCHA, ref("matcha", "Pure")],
  "0eusjcbmx1": [ref("frappe", "Vanilla"), ref("chocolate", "Hot Chocolate")],
  "16zfdzkzm1": [FLAGSHIP, KARAK],
  ldfe553tl1: [FLAGSHIP, KARAK],
  "81f0isabh1": [FLAGSHIP, KARAK],
  ltsjdhf7k1: [FLAGSHIP, KARAK],
  oksy2day21: [ref("frappe", "Coffee"), ref("chocolate", "Hot Chocolate")],
  y51pjdevp1: [FLAGSHIP, KARAK],
  "0vchtbg4i1": [FLAGSHIP, ref("frappe", "Vanilla")],
  "9n8pjd70g1": [ref("topping", "Classic Cheese Cream"), ref("topping", "Coffee Crème")],
  n6xt2fxuy1: [FLAGSHIP, ref("iced-tea", "Peach")],
  "2gm1lf3b91": [ref("frappe", "Vanilla"), FLAGSHIP],
  "19v1azct91": [ref("iced-tea", "Lemon"), ref("frappe", "Vanilla")],
  r1je7ivvv1: [ref("frappe", "Coffee"), ref("chocolate", "Hot Chocolate")],
  kjnji32hz1: [ref("chocolate", "Hot Chocolate"), ref("frappe", "Vanilla")],
  edh081ze31: [MATCHA, ref("matcha", "Strawberry")],
  vb9gvbp5m1: [ref("chocolate", "Hot Chocolate"), KARAK],
  eljzud0n91: [ref("frappe", "Vanilla"), ref("milkshake", "Vanilla")],
  "501pcdanj1": [FLAGSHIP, KARAK],
  gflfp1fx41: [MATCHA, ref("matcha", "Strawberry")],
  "251dndgsb1": [KARAK, ref("chai-latte", "Masala")],
};
