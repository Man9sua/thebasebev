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
};
