import { PRODUCTS } from "@/data/products";

export const SAMPLE_FLAVOURS: Readonly<Record<string, readonly string[]>> = {
  milkshake: ["Banana", "Mango", "Date", "Honey Dew", "Strawberry", "Vanilla", "Yogurt", "Cookies & Cream", "Rainbow Unicorn", "No Added Sugar", "Mango Lassi", "Peanut Butter", "Purple Yum Ube", "Red Velvet", "Saffron", "Salted Caramel Cookies"],
  frappe: ["Coffee", "Salted Caramel", "Vanilla", "Blueberry", "Chocolate", "Coconut", "Dubai Chocolate", "Green Tea", "Hazelnut", "Limoncello", "Mango Coconut", "No Added Sugar", "Peanut Butter", "Pistachio", "Salted Pistachio", "Spiced Chai", "Strawberry", "Ube", "Yogurt"],
  matcha: ["Classic", "Pure", "Mango Coconut", "Anchan Blueberry", "Pink", "Raspberry", "Strawberry", "Purple Yum Ube", "Hojicha", "Pecan Kumquat", "No Added Sugar", "Pistachio", "Protein", "Yuzu"],
  "chai-latte": ["Karak", "Masala", "Iced Karak", "Karak Saffron", "Karak Ginger", "Karak No Added Sugar", "Masala No Added Sugar"],
  chocolate: ["Hot Chocolate", "Hot Chocolate Pudding", "Hot Chocolate No Sugar", "Hot Chocolate Pistachio", "Hot Chocolate Coconut", "Hot Chocolate Gingerbread", "Hot Chocolate Italian Thick", "Hot Chocolate Masala Chai", "Hot Chocolate Mint", "Hot Chocolate Orange", "Hot Chocolate Peanut Butter", "Hot Chocolate Raspberry", "Hot Chocolate Red Velvet", "Ruby Chocolate", "Hot Chocolate Salted Caramel", "Hot Chocolate Spiced", "White Chocolate", "Hot Chocolate Toasted Marshmallow"],
  cordial: ["Classic Mojito", "Red Rose Lemon", "Sweet and Sour Mix", "Botanical Tonic", "Dates Cola", "Green Tea Mojito", "Hibiscus & Mint", "Mango & Chili", "Yuzu & Finger Lime", "Pink Grapefruit & Rosemary"],
  "iced-tea": ["Lemon", "Peach", "Mango", "Green", "Arnold Palmer", "No Added Sugar", "Ginger Lemon", "Guava", "Hibiscus", "Jasmine", "Pineapple", "Pomegranate", "Rose", "Strawberry"],
  "raf-coffee": ["Vanilla", "Salted Caramel", "Banana Ice Cream", "Banana Ice Cream Salted Caramel", "Pineapple Caramel", "Ptichye Moloko", "Raspberry Coconut", "Spanish Peach", "No Added Sugar", "Cherry Coconut", "Cola", "Lavender", "Mandarin Caramel", "Mango Coconut", "Orange Sundae", "Pistachio", "Tangerine Cookies", "Pomegranate"],
  "cream-latte": ["Birds Dream", "Blueberry", "Cheesy Cream", "Citrus Sundae", "Tropical Berry", "Salty Caramel Sunset", "Golden Caramel Banana", "Vanilla Sky", "Nutty Pistachio"],
  tea: ["Black", "Green", "Jasmine"],
  topping: ["Classic Cheese Cream", "Coffee Crème", "Cherry", "Hibiscus", "Blueberry", "Chocolate", "Cookies & Cream", "Coconut", "Crème Brûlée", "Mango", "Matcha Bliss", "Rose", "Saffron", "Salted Caramel", "Sea Salt Cream", "Strawberry", "Vanilla", "Yogurt"],
  jam: ["Strawberry Watermelon", "Lemon Ginger Honey", "Pomegranate Rose", "Mango Passion Fruit", "Sea Buckthorn Orange", "Apple Cinnamon Cardamom"],
  "sugar-free": ["Amaretto", "Cherry", "Mango", "Mint", "Black Currant", "Coconut", "Melon", "Peach", "Raspberry", "Hazelnut", "Banana", "Blueberry", "Caramel", "Grapefruit", "Green Apple", "Pear", "Peppermint", "Pistachio", "Strawberry"],
  "sugar-syrup": ["Vanilla", "Salted Caramel", "Hazelnut", "Raspberry", "Mango", "Blueberry"],
  garnish: ["Strawberry Cubes", "Banana Cubes", "Dragon Fruit Cubes", "Kiwi Cubes", "Mango Cubes", "Blueberry Cubes", "Cherry Cubes", "Raspberry Cubes"],
  vending: ["Chocolate", "Chocolate No Added Sugar", "Karak", "Matcha", "Banana Ice Cream Salted Caramel"],
  puree: ["Raspberry", "Peach", "Strawberry", "Blueberry", "Passion fruit", "Mango", "Coconut"],
  sauce: ["Salted Caramel", "Chocolate", "White chocolate"],
  "add-ons": ["Electrolyte", "Prebiotic fiber", "Immunity", "Glycine", "Magnesium", "Collagen", "Creatine"],
  "colour-collection": ["Matcha", "Hojicha", "Butterfly Pea", "Dragon Fruit", "Ube"],
  electrolyte: ["Orange", "Pomegranate", "Lemon mint", "Lemon", "Mango"],
  "at-home": [
    "Matcha Mango Coconut", "Matcha Blue", "Matcha Pink", "Matcha Raspberry", "Matcha Strawberry",
    "Chocolate Strawberry", "Chocolate Orange", "Chocolate Mocha",
    "Iced Tea Lemon", "Iced Tea Peach",
    "Chai Latte Karak", "Milkshake Cookies & Cream", "Cordial Dates Cola",
  ],
};

export type SampleProduct = Readonly<{ slug: string; name: string; flavours: readonly string[] }>;

export const SAMPLE_PRODUCTS: readonly SampleProduct[] = PRODUCTS.flatMap((product) => {
  const flavours = SAMPLE_FLAVOURS[product.slug];
  return flavours ? [{ slug: product.slug, name: product.name, flavours }] : [];
});

export function sampleProductFor(productName: string | undefined): SampleProduct | undefined {
  return productName ? SAMPLE_PRODUCTS.find((product) => product.name === productName) : undefined;
}
