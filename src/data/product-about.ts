// "What is ..." texts, one per line: what the product is and the dose, from the lab specifications and the line pages.
export const PRODUCT_ABOUT: Record<string, { title: string; text: string }> = {
  "raf-coffee": { title: "What is Raf coffee?", text: "Raf is espresso steamed together with cream and vanilla sugar. Our base replaces the cream and the sugar: 20 g, 200 ml of milk and an espresso, steamed together. There is no coffee in the base." },
  "cream-latte": { title: "What is a cream latte?", text: "A latte with the body of cream and a dessert flavour. Froth 20 g with 200 ml of milk and pour in an espresso. There is no coffee in the base and it contains milk protein." },
  "chai-latte": { title: "What is a chai latte?", text: "Black tea, milk and spices in one powder: cardamom for karak, cardamom, ginger, cinnamon and cloves for masala. 25 g with 150 ml of milk or hot water makes one cup." },
  matcha: { title: "What is matcha?", text: "Matcha is green tea leaves milled to a fine powder. Our latte base mixes it with creamer and sugar, so the barista adds only milk." },
  chocolate: { title: "What is The Base Chocolate?", text: "A hot chocolate powder made for drinks, not for baking. Classic has cocoa and sugar, so you add only milk: 35 g and 200 ml. No Added Sugar is cocoa powder and maltodextrin." },
  milkshake: { title: "What is The Base Milkshake?", text: "A thick milkshake without ice cream or a freezer. Blend 30 g with 200 ml of milk and 100 g of ice for 30 seconds." },
  frappe: { title: "What is a frappe?", text: "A frappe base that holds milk, coffee and ice together, so the drink does not separate. Blend 35 g with milk, espresso and ice for 30 seconds. The Coffee flavour has instant coffee inside." },
  "iced-tea": { title: "What is The Base Iced Tea?", text: "Black tea, sugar and flavour in one powder, with no brewing. Stir 20 g into 150 ml of cold water and pour it over 150 g of ice." },
  cordial: { title: "What is a cordial?", text: "A base for lemonades and mocktails without alcohol. Stir 15 g into sparkling water and pour it over ice." },
  jam: { title: "What is The Base Jam?", text: "A dry base for fruit tea: fruit juice powder, black tea and sugar in one pack. Stir 15 g into hot water for 15 seconds. It contains caffeine from the tea." },
  topping: { title: "What is Cold Foam?", text: "A powder you whip with cold milk into a thick foam for iced coffee, matcha or tea. Ready in a minute, without fresh cream or gas chargers." },
  garnish: { title: "What is a garnish?", text: "Freeze dried fruit in small cubes, one ingredient in each pack. 1 to 2 g on top of a drink or a dessert adds colour and taste. Nothing to wash or slice." },
  tea: { title: "What is The Base Tea?", text: "Real tea in powder, 1 g in each sachet, with no sugar. It dissolves in hot or cold water: pour, stir and serve." },
  "sugar-free": { title: "What is Sugar Free?", text: "A 1 g sachet that gives coffee or tea a flavour such as hazelnut, coconut or mint. It has 0 g of sugar and no sweeteners, so the guest decides how sweet the drink is." },
  vending: { title: "What is The Base Vending?", text: "Powders for machines that dose from a hopper. The machine adds only hot water: 20 g and 200 ml make one 8 oz cup." },
};
