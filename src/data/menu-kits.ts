// Paid recipe kits for cafés: tech cards sold as a PDF on /menu-kits.
// Prices are in fils (AED 1 = 100 fils), the amount the buyer pays.

export type MenuKit = Readonly<{
  slug: string;
  title: string;
  short: string;
  image: string;
  // null: not on sale yet.
  price: number | null;
  drinks?: readonly string[];
  file?: string;
}>;

export const MENU_KITS: readonly MenuKit[] = [
  {
    slug: "summer-2027",
    title: "Summer Menu Kit 2027",
    short: "14 cold drinks: iced tea, lemonades, mojitos, cold foam, iced chai, frappe and milkshakes.",
    image: "/images/hero-cordial.webp",
    price: 3500,
    file: "The Base Summer Menu Kit 2027.pdf",
    drinks: ["Iced Tea", "Iced Pandan Tea", "Green Tropic", "Sparkling Cordial", "Your Own Lemonade", "Lychee Petal Mojito", "Mango Passion Fruit Mojito",
      "Pink Dragon Cloud", "Persian Blue", "Iced Dirty Chai", "Peach Breeze", "Classic Frappe", "Peach Mango Milkshake", "Cool Melon Milkshake"],
  },
  { slug: "bubble-tea", title: "Bubble Tea Kit", short: "Milk teas with tapioca and fruit teas with popping boba, with cheese foam and tea preparations.", image: "/images/hero-tea.webp", price: null },
  {
    slug: "matcha-bar",
    title: "Matcha Bar Kit",
    short: "11 drinks: hot and iced matcha, hojicha and ube, with cheese foam and cloud toppings.",
    image: "/images/hero-matcha.webp",
    price: 3500,
    file: "The Base Matcha Bar Kit.pdf",
    drinks: ["Hot Matcha Latte", "Iced Matcha Latte", "Iced Matcha, No Added Sugar", "Matcha Cheesecake Latte", "Pistachio Berry Matcha", "Iced Pink Matcha Cheese Cream", "Hot Hojicha Latte", "Iced Hojicha Latte", "Iced Hojicha Cheese Cream", "Blue Vanilla Hojicha Cloud", "Iced Ube Cheese Cream"],
  },
  {
    slug: "ramadan-karak",
    title: "Ramadan and Karak Kit",
    short: "11 drinks for iftar and suhoor: karak, masala and saffron chai, iced chai and saffron hot chocolate.",
    image: "/images/hero-chai-latte.webp",
    price: 3500,
    file: "The Base Ramadan and Karak Kit.pdf",
    drinks: ["Hot Chai Latte", "Karak Ginger Chai Latte", "Vanilla Dream Karak", "Spiced Masala", "Winter Saffron Date Masala Chai", "Orange Chai", "Iced Dirty Chai", "Spiced Saffron Hot Choco", "Saffron Cloud Hot Chocolate", "Saffron Foam Hot Chocolate", "Persian Blue Cold Foam"],
  },
  { slug: "cold-foam", title: "Cold Foam Kit", short: "Foams on coffee, matcha, iced tea and lemonade, with the dose for each cup.", image: "/images/hero-cream-latte.webp", price: null },
  { slug: "frappe-milkshake", title: "Frappe and Milkshake Kit", short: "Blended drinks that do not separate, with and without coffee.", image: "/images/hero-frappe.webp", price: null },
];

export function findMenuKit(slug: unknown): MenuKit | undefined {
  return typeof slug === "string" ? MENU_KITS.find((kit) => kit.slug === slug && kit.price !== null) : undefined;
}

export function menuKitPrice(kit: MenuKit) {
  return kit.price === null ? "" : `AED ${(kit.price / 100).toFixed(0)}`;
}

export function menuKitIntegration(mode: "test" | "live") {
  return `the_base_menu_kits_${mode}`;
}
