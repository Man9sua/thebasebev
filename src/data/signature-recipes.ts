// Signature drinks from the lab's recipe book (Google Sheet "Recipes": Winter Hot, Signature Drink Collection).
// Doses are copied from the sheet as they stand. A recipe the sheet marks "Check", one that names
// another company's brand, one with no cup size or no amount of ice, or one whose list and method
// disagree is left out until the lab confirms it.
export type SignatureRecipe = {
  name: string;
  /** Product line of the base. */
  line: string;
  /** Other lines the drink takes a base from, as the sheet's "Line" names them. One pack price does not give the cost of such a drink. */
  also?: readonly string[];
  serve: string;
  rows: readonly (readonly [string, string])[];
  method: string;
};

const MILKSHAKE = "Blend all ingredients for 30 seconds until smooth. Pour into a 12 oz glass.";
const shake = (name: string, fruit: readonly (readonly [string, string])[], garnish: string, base: readonly [string, string] = ["Yogurt base", "30 g"], milk = "200 ml", ice = "100 g"): SignatureRecipe =>
  ({ name, line: "milkshake", serve: "Blended, 12 oz", rows: [base, ["Milk", milk], ...fruit, ["Ice", ice]], method: `${MILKSHAKE} Garnish: ${garnish}.` });

export const SIGNATURE_RECIPES: readonly SignatureRecipe[] = [
  { name: "Banana Bread Hojicha", line: "colour-collection", also: ["raf-coffee", "topping"], serve: "Hot, 8 oz", rows: [["Hojicha powder", "5 g"], ["Banana Ice Cream Salted Caramel Raf base", "10 g"], ["Milk", "180 ml"], ["Banana Bread cold foam", "20 g"]], method: "Combine the hojicha powder, the Raf base and milk in a pitcher. Steam until smooth, to 65 °C. Pour into an 8 oz cup, leaving room for the foam. Top with 20 g of Banana Bread cold foam." },
  { name: "Spiced Saffron Hot Chocolate", line: "chocolate", also: ["chai-latte"], serve: "Hot, 8 oz", rows: [["Chocolate Classic base", "20 g"], ["Chai Latte Saffron Karak base", "20 g"], ["Milk", "180 ml"], ["Cinnamon powder", "a dusting"]], method: "Combine both bases and milk in a pitcher. Steam until smooth, to 60 to 65 °C. Pour into an 8 oz cup, leaving 10 ml of headroom. Finish with a dusting of cinnamon." },
  { name: "Orange Chocolate Truffle Latte", line: "chocolate", serve: "Hot, 8 oz", rows: [["Chocolate Orange base", "35 g"], ["Milk", "180 ml"], ["Ground cinnamon", "a light dusting"]], method: "Combine the base and milk. Steam until smooth, to 60 to 65 °C. Pour into an 8 oz cup, leaving 10 ml of headroom. Finish with a light dusting of cinnamon." },
  { name: "Strawberry Chocolate S'mores Latte", line: "chocolate", serve: "Hot, 8 oz", rows: [["Chocolate Strawberry base", "35 g"], ["Milk", "180 ml"], ["Mini marshmallows", "5–8 g"]], method: "Combine the base and milk. Steam until smooth, to 60 to 65 °C. Pour into an 8 oz cup, leaving 10 ml of headroom. Arrange the marshmallows on top and toast them with a kitchen torch until golden, with the flame away from the cup and sleeves." },
  { name: "Winter Saffron Date Masala Chai", line: "chai-latte", serve: "Hot, 8 oz", rows: [["Chai Latte Karak Saffron base", "25 g"], ["Milk", "180 ml"], ["Date syrup", "10 ml"]], method: "Combine the base, date syrup and milk. Steam until smooth, to 60 to 65 °C. Pour into an 8 oz cup, leaving 10 ml of headroom." },
  { name: "Orange Blossom Hot Chocolate", line: "chocolate", also: ["raf-coffee"], serve: "Hot, 8 oz", rows: [["Chocolate Classic base", "15 g"], ["Orange Sundae Raf base", "15 g"], ["Milk", "180 ml"]], method: "Combine both bases and milk. Steam until smooth, to 60 to 65 °C. Pour into an 8 oz cup, leaving 10 ml of headroom." },

  { name: "Banana Split Raf", line: "raf-coffee", serve: "Blended, 12 oz", rows: [["Banana Ice Cream Salted Caramel Raf base", "30 g"], ["Milk", "200 ml"], ["Espresso", "20 ml"], ["Date syrup", "15 ml"], ["Ripe pear, peeled and chopped", "30 g"], ["Ice", "100 g"]], method: "In a blender combine the Raf base, cold milk, date syrup and pear. Add the espresso and ice. Blend until smooth and creamy. Pour into a 12 oz glass. Garnish: a pear slice, a banana chip or a light dusting of cinnamon." },
  { name: "Sunrise Citrus Raf", line: "raf-coffee", serve: "Blended, 12 oz", rows: [["Orange Sundae Raf base", "30 g"], ["Milk", "200 ml"], ["Espresso", "20 ml"], ["Fresh orange juice", "40 ml"], ["Fresh mango chunks", "30 g"], ["Fresh pineapple chunks", "30 g"], ["Orange zest", "a pinch"], ["Ice", "100 g"]], method: "Blend the Raf base, milk, orange juice, mango, pineapple, espresso and orange zest with ice until smooth. Pour into a 12 oz glass. Garnish: an orange slice, mango pieces or mint." },
  { name: "Salted Caramel Berry", line: "raf-coffee", serve: "Hot, 8 oz", rows: [["Salted Caramel Sundae Raf base", "20 g"], ["Milk", "200 ml"], ["Espresso", "20 ml"], ["Cranberry compote", "20 g"]], method: "In a pitcher combine milk, the Raf base, espresso and cranberry compote. Steam to 65 °C. Serve in an 8 oz cup. Garnish: dried cranberries or a curl of orange zest." },

  { name: "Peach Breeze", line: "chai-latte", serve: "Iced, 12 oz", rows: [["Karak base", "30 g"], ["Milk", "200 ml"], ["Peach purée", "30 g"], ["Rosemary syrup", "20 g"], ["Ice", "100 g"]], method: "In a shaker combine milk, the karak base, peach purée and rosemary syrup. Shake without ice until fully mixed and slightly frothy. Pour into a 12 oz cup over ice. Garnish: rosemary or a peach slice." },
  { name: "Orange Chai", line: "chai-latte", serve: "Iced, 12 oz", rows: [["Karak base", "30 g"], ["Milk", "200 ml"], ["Fresh orange juice", "30 ml"], ["Clove syrup", "20 ml"], ["Ice", "100 g"]], method: "In a shaker combine everything except the ice. Shake without ice until fully mixed and slightly frothy. Pour into a 12 oz cup over ice. Garnish: a dried orange slice and a whole clove." },

  { name: "Chocolate Berry Chill", line: "chocolate", serve: "Iced, 12 oz", rows: [["Chocolate base", "45 g"], ["Milk", "200 ml"], ["Mixed berry purée", "30 g"], ["Vanilla syrup", "10 ml"], ["Ice", "120 g"]], method: "In a shaker combine milk, the base, vanilla syrup and berry purée. Shake well without ice. Pour into a 12 oz cup over ice. Garnish: vanilla cold foam and crushed nuts." },
  { name: "Gianduja Cocoa", line: "chocolate", serve: "Iced, 12 oz", rows: [["Chocolate base", "45 g"], ["Milk", "200 ml"], ["Hazelnut syrup", "15 ml"], ["Vanilla syrup", "10 ml"], ["Sea salt", "a pinch"], ["Ice", "100 g"]], method: "In a shaker combine milk, the base, both syrups and sea salt. Shake well without ice. Pour into a 12 oz cup over ice. Garnish: crushed hazelnuts or chocolate shavings." },

  shake("Avocado Milkshake", [["Avocado", "60 g"]], "a fresh slice of avocado", ["Yogurt base", "40 g"], "180 ml", "80 g"),
  shake("Peach Rose Milkshake", [["Frozen peach slices", "60 g"], ["Rose water", "20 ml"]], "peach slices and rose petals"),
  shake("Apple Feta Milkshake", [["Green apple", "40 g"], ["Feta cheese", "10 g"], ["Lemon juice", "10 g"]], "a mint leaf or an apple slice"),
  shake("Blueberry Acai Milkshake", [["Fresh blueberries", "5 g"], ["Frozen acai purée", "50 g"]], "a dusting of blueberry garnish and one blueberry"),
  shake("Peach Mango Milkshake", [["Frozen mango chunks", "40 g"], ["Frozen peach slices", "40 g"]], "a thin peach slice on the rim or dried mango"),
  shake("Strawberry Banana Milkshake", [["Fresh strawberry", "40 g"], ["Fresh banana", "40 g"]], "a slice of banana or strawberry"),
  shake("Kiwi Milkshake", [["Fresh kiwi", "60 g"], ["Honeydew melon balls", "3 g"]], "a slice of kiwi and a mint sprig"),
  shake("Lavender Lychee Milkshake", [["Fresh lychee", "40 g"], ["Dried lavender", "2 g"]], "a lychee and a few lavender petals"),
  shake("Cinnamon Apple Milkshake", [["Red apple", "40 g"], ["Ground cinnamon", "2 pinches"]], "apple slices"),
  shake("Fizzy Berry Milkshake", [["Raspberry jam", "40 g"], ["Lemon zest", "a pinch"], ["Fresh raspberries", "3 pieces"]], "the raspberries on top"),
  shake("Cool Melon Milkshake", [["Fresh watermelon", "60 g"], ["Mint leaves", "6 leaves"]], "a triangle of watermelon on the rim"),
  shake("Pear Pistachio Milkshake", [["Pistachio sauce", "35 g"], ["Pear, fresh or frozen", "30 g"]], "10 g of pistachio sauce drizzled on top and 1 g of pistachio crumbs", ["Vanilla milkshake base", "30 g"]),

  { name: "Mango Passion Fruit Mojito", line: "cordial", serve: "Iced, 12 oz, no alcohol", rows: [["Mojito base", "15 g"], ["Sparkling water", "150 ml"], ["Passion fruit", "40 g"], ["Fresh mango", "30 g"], ["Mint leaves", "8 leaves"], ["Ice", "150 g"]], method: "Stir the base into the sparkling water until it dissolves. In the serving glass lightly muddle the mango, passion fruit and mint. Add ice, pour the drink over and stir. Garnish: mango cubes, a lime slice and mint." },
  { name: "Iced Pandan Tea", line: "iced-tea", serve: "Iced, 12 oz", rows: [["Green Iced Tea base", "20 g"], ["Water", "150 ml"], ["Pandan syrup", "10 ml"], ["Ice", "150 g"]], method: "In a shaker combine water, the base and pandan syrup. Shake without ice until fully mixed and slightly frothy. Pour over the ice. Garnish: a pandan leaf tied in a knot." },
  { name: "Green Tropic", line: "iced-tea", serve: "Iced, 12 oz", rows: [["Green Iced Tea base", "20 g"], ["Water", "150 ml"], ["Pineapple syrup", "30 ml"], ["Lemongrass syrup", "10 ml"], ["Ice", "150 g"]], method: "In a shaker combine water, the base and both syrups. Shake without ice until fully mixed and slightly frothy. Pour over the ice. Garnish: a lemongrass stalk or a pineapple wedge." },
];
