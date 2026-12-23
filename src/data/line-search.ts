// Words people in the UAE type into Google, for the two lines where the search is biggest (Ubersuggest, December 2026).
// English pages only. Facts come from the lab specifications and the product files.
export type LineSearch = {
  flavours: string;
  prepare: string;
  guide: { title: string; text: string; columns: readonly { line: string; flavour: string; name: string }[]; rows: readonly (readonly [string, ...string[]])[] };
  questions: readonly { q: string; a: string }[];
};

export const LINE_SEARCH: Readonly<Record<string, LineSearch>> = {
  chocolate: {
    flavours: "Choose your chocolate powder",
    prepare: "How to make hot chocolate from powder",
    guide: {
      title: "Classic or No Added Sugar",
      text: "Both are chocolate powders for drinks: hot chocolate, iced chocolate and mocha. They are not made for baking.",
      columns: [
        { line: "chocolate", flavour: "Hot Chocolate", name: "Hot Chocolate Classic" },
        { line: "chocolate", flavour: "Hot Chocolate No Sugar", name: "No Added Sugar" },
      ],
      rows: [
        ["Inside", "Cocoa powder, sugar, maltodextrin, flavourings, stabiliser", "Cocoa powder and maltodextrin"],
        ["Taste", "Medium sweet. Add only milk", "Cocoa without sweetness. Add any syrup or serve as it is"],
        ["Dose", "35 g and 200 ml of milk", "35 g and 200 ml of milk"],
        ["Cups from 500 g", "14", "14"],
      ],
    },
    questions: [
      { q: "Is chocolate powder the same as cocoa powder?", a: "No. Cocoa powder is bitter and needs sugar. Hot Chocolate Classic already has cocoa powder and sugar, so you add only milk. No Added Sugar has cocoa powder and maltodextrin, and you choose the syrup." },
      { q: "How much chocolate powder do I need for one cup?", a: "35 g for 200 ml of milk, one 8 oz cup. For an iced chocolate take 45 g, because ice makes the drink weaker. One 500 g pack makes 14 hot cups." },
      { q: "Is there milk in the chocolate powder?", a: "Hot Chocolate Classic and No Added Sugar have no milk in the recipe, but may contain traces of milk. You can mix them with dairy or plant milk. Check the specification of other flavours." },
    ],
  },
  matcha: {
    flavours: "Choose your matcha powder",
    prepare: "How to make a matcha latte",
    guide: {
      title: "Pure matcha powder or matcha latte base",
      text: "Pure matcha is only tea, and the barista builds the drink. The latte base already has matcha, creamer and sugar, so one scoop and milk make the drink.",
      columns: [
        { line: "matcha", flavour: "Pure", name: "Matcha Pure" },
        { line: "matcha", flavour: "Classic", name: "Matcha Classic latte base" },
      ],
      rows: [
        ["Inside", "Natural matcha powder, nothing else", "Creamer, sugar, matcha powder, flavourings, stabiliser, sweetener"],
        ["Taste", "Matcha without sugar. You choose the sweetness", "Ready sweet latte"],
        ["Dose", "3 g, 40 ml of water at 70 °C and 170 ml of milk", "20 g and 200 ml of milk"],
        ["Cups from 500 g", "166", "25"],
        ["Milk", "No milk in the recipe, may contain traces", "Contains milk protein"],
      ],
    },
    questions: [
      { q: "How much matcha powder do I need for one latte?", a: "3 g of Matcha Pure or 20 g of the latte base for an 8 oz cup. For an iced latte from the base take 30 g and 230 ml of milk." },
      { q: "Is it real matcha?", a: "Matcha Pure is 100% matcha powder. The Classic latte base has natural matcha powder together with creamer and sugar. The full list of ingredients is in each specification." },
      { q: "Do you have ube and other colours?", a: "Yes. Purple Yum Ube, Pink, Strawberry, Raspberry and Anchan Blueberry are mixed like the latte base: 20 g and 200 ml of milk. There is also Hojicha, a roasted green tea." },
    ],
  },
};
