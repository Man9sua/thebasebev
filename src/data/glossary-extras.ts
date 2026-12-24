// What Search Console showed in December 2026: a glossary term that people open for a recipe, not for a definition.
// The term keeps its text from the content file. The recipe, the links and the search snippet live here.
type Link = readonly [href: string, label: string];
export type GlossaryExtra = {
  title: string;
  description: string;
  recipe: { heading: string; note: string; columns: readonly string[]; rows: readonly (readonly string[])[] };
  links: readonly Link[];
  questions: readonly { q: string; a: string }[];
};

export const GLOSSARY_EXTRAS: Readonly<Record<string, GlossaryExtra>> = {
  // 10,294 impressions and 15 clicks in 28 days, position 6.8.
  "raf-coffee": {
    title: "Raf Coffee: What It Is and How to Make It | The Base",
    description: "Raf coffee is espresso steamed together with cream and vanilla sugar. Recipe for one 8 oz cup: 20 ml espresso, 200 ml milk, 20 g raf base, 65 °C.",
    recipe: {
      heading: "Raf coffee recipe for one cup",
      note: "With a raf base you need no cream and no vanilla sugar. Everything goes into one pitcher.",
      columns: ["Hot, 8 oz", "Iced, 12 oz"],
      rows: [
        ["Raf base", "20 g", "30 g"],
        ["Milk", "200 ml", "250 ml, cold"],
        ["Espresso", "20 ml", "20 ml"],
        ["Ice", "None", "150 g"],
        ["Method", "Steam all together to 65 °C", "Blend without the ice, pour over ice"],
      ],
    },
    links: [
      ["/raf-coffee", "Raf coffee base, 25 cups from a pack"],
      ["/blog/what-is-raf-coffee-cafe-guide", "Raf coffee guide with 3 recipes"],
      ["/blog/raf-coffees-recipe-isnt-ready-to-travel", "Why the cream recipe does not travel"],
    ],
    questions: [
      { q: "What is the difference between raf coffee and a latte?", a: "For a latte you steam the milk and pour it over the espresso. For a raf you steam the espresso, the cream and the sugar together, so the drink is thicker and sweeter." },
      { q: "Is there cream in raf coffee?", a: "In the classic recipe, yes. With a raf base you steam milk instead. The base gives the creamy body, so there is no fresh cream to keep cold." },
      { q: "Is raf coffee sweet?", a: "Yes, medium sweet. The classic recipe uses vanilla sugar, and a raf base already has the sweetness inside." },
    ],
  },
  // Doses: sheet "Recipes", tab "All Product Lines" (Pure Powder: Ube; Matcha: Purple Ube).
  "ube-latte": {
    title: "Ube Latte: What It Is and How to Make It | The Base",
    description: "Ube latte is a purple yam drink with milk. Recipe for one iced cup: 5 g pure ube powder, 20 ml water at 70 °C, 220 ml milk, 80 g ice.",
    recipe: {
      heading: "Ube latte recipe for one cup",
      note: "Pure ube powder has no sugar, so you set the sweetness. The ube base already has it inside.",
      columns: ["Iced, pure ube powder", "Hot, 10 oz, ube base"],
      rows: [
        ["Powder", "5 g Pure Ube", "20 g Matcha Purple Yum Ube base"],
        ["Water", "20 ml at 70 °C", "None"],
        ["Milk", "220 ml, cold", "200 ml"],
        ["Ice", "80 g", "None"],
        ["Method", "Whisk the powder in the water, pour over the milk and ice", "Steam the base with the milk to 65 °C"],
      ],
    },
    links: [
      ["/pure-powders", "Pure ube powder in 100 g tins"],
      ["/matcha", "Matcha line with the Purple Yum Ube base"],
      ["/blog/ube-latte-explained-for-cafe-owners", "Ube latte for café owners: cost and three ways to sell it"],
    ],
    questions: [
      { q: "Is ube the same as taro?", a: "No. Ube is purple yam, taro is another root. Ube is sweeter with a vanilla note and a deeper purple. Taro is starchier and paler." },
      { q: "Is there caffeine in an ube latte?", a: "Not in pure ube powder. A shot of espresso on top makes it a dirty ube latte." },
      { q: "How many drinks are in a 100 g tin?", a: "20 drinks at 5 g a drink." },
    ],
  },
  // Doses: chai latte standard of the sheet (25 g base to 150 ml) and the dirty chai post of 5 December 2026.
  "dirty-chai": {
    title: "Dirty Chai: What It Is and How to Make It | The Base",
    description: "Dirty chai is a chai latte with a shot of espresso. Recipe for one iced 12 oz cup: 25 g chai base, 150 ml milk, 100 g ice, 20 ml espresso.",
    recipe: {
      heading: "Dirty chai recipe for one cup",
      note: "The chai base holds the tea, the spices and the sweetness. The barista adds milk and a fresh shot.",
      columns: ["Iced, 12 oz", "Hot, 8 oz"],
      rows: [
        ["Chai latte base", "25 g", "25 g"],
        ["Milk", "150 ml, cold", "150 ml"],
        ["Ice", "100 g", "None"],
        ["Espresso", "20 ml", "20 ml"],
        ["Method", "Shake the base with the milk, pour over ice, pour the espresso on top", "Steam the base with the milk, pour the espresso through the foam"],
      ],
    },
    links: [
      ["/chai-latte", "Chai latte and karak bases, 20 cups from a pack"],
      ["/blog/dirty-chai-dirty-matcha-cafe-builds", "Dirty chai and dirty matcha: four recipes"],
      ["/blog/karak-vs-masala-chai-for-cafes", "Karak or masala chai: the difference"],
    ],
    questions: [
      { q: "Why is it called dirty?", a: "The espresso leaves a dark mark on the pale chai. The same name is used for a dirty matcha." },
      { q: "How do you keep the espresso layer on top?", a: "Keep the chai cold, pull the shot last and pour it slowly onto the ice. Leave 10 to 20 ml of room in the cup for it." },
      { q: "Karak or masala base?", a: "Both work. Karak is the tea and cardamom taste of the Gulf, masala has more spice." },
    ],
  },
  // Doses: raf standard (20 g to 200 ml milk) and "Iced Spanish Peach Raf" in the tab "Signature Drink Collection".
  "spanish-latte": {
    title: "Spanish Latte: What It Is and How to Make It | The Base",
    description: "A Spanish latte is espresso with milk and condensed milk. Recipe without condensed milk: 20 g raf base, 200 ml milk, 20 ml espresso, 65 °C.",
    recipe: {
      heading: "Spanish latte recipe without condensed milk",
      note: "The classic takes condensed milk, which sticks to the spoon and is hard to dose. A raf base gives the same sweet, dense cup from a weighed powder.",
      columns: ["Hot, 8 oz", "Iced, peach"],
      rows: [
        ["Base", "20 g raf base", "25 g Spanish Peach raf base"],
        ["Water", "None", "30 ml, to dissolve the base"],
        ["Milk", "200 ml", "170 ml"],
        ["Espresso", "20 ml", "1 shot"],
        ["Ice", "None", "120 g"],
        ["Method", "Steam all together to 65 °C", "Shake the base with the water, add espresso and milk, pour over ice"],
      ],
    },
    links: [
      ["/raf-coffee", "Raf coffee bases, 25 cups from a pack"],
      ["/blog/spanish-latte-for-cafes-builds", "Spanish latte for cafés: the classic and three versions"],
      ["/glossary/raf-coffee", "What raf coffee is"],
    ],
    questions: [
      { q: "Is a Spanish latte from Spain?", a: "No. The name stuck in the Gulf for a latte sweetened with condensed milk." },
      { q: "What is the difference between a Spanish latte and a latte?", a: "A latte has no sugar. A Spanish latte is sweetened with condensed milk, so it is sweeter and denser." },
      { q: "Can it be made with oat or almond milk?", a: "Yes. With a raf base keep the same 20 g and 200 ml of plant milk, hot or iced." },
    ],
  },
};
