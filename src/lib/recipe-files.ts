// Raw recipe files, one import per file. Kept apart from recipes.ts so code on the
// Worker (the Telegram bot) can read them without the build-time checks that use node:fs.
import icedHojichaCheeseCream from "../../content/recipes/iced-hojicha-cheese-cream.json";
import hotHojichaLatte from "../../content/recipes/hot-hojicha-latte.json";
import icedHojichaLatte from "../../content/recipes/iced-hojicha-latte.json";
import persianBlueColdFoam from "../../content/recipes/persian-blue-cold-foam.json";
import pinkDragonCloud from "../../content/recipes/pink-dragon-cloud.json";
import blueVanillaHojichaCloud from "../../content/recipes/blue-vanilla-hojicha-cloud.json";
import icedPeachMangoCreamTea from "../../content/recipes/iced-peach-mango-cream-tea.json";
import spicedMasala from "../../content/recipes/spiced-masala.json";
import matchaCheesecakeLatte from "../../content/recipes/matcha-cheesecake-latte.json";
import rafBananaBreadSaltedCaramel from "../../content/recipes/raf-banana-bread-salted-caramel.json";
import hotChocolate from "../../content/recipes/hot-chocolate.json";
import icedUbeCheeseCream from "../../content/recipes/iced-ube-cheese-cream.json";
import icedPinkMatchaCheeseCream from "../../content/recipes/iced-pink-matcha-cheese-cream.json";
import saffronFoamHotChocolate from "../../content/recipes/saffron-foam-hot-chocolate.json";
import saffronCloudHotChocolate from "../../content/recipes/saffron-cloud-hot-chocolate.json";
import karakGingerChaiLatte from "../../content/recipes/karak-ginger-chai-latte.json";
import sourLemonadeAnyPuree from "../../content/recipes/sour-lemonade-any-puree.json";
import lycheePetalMojito from "../../content/recipes/lychee-petal-mojito.json";
import icedMatchaNoAddedSugar from "../../content/recipes/iced-matcha-no-added-sugar.json";
import icedMontBlanc from "../../content/recipes/iced-mont-blanc.json";
import icedChocolateFoamEspresso from "../../content/recipes/iced-chocolate-foam-espresso.json";
import blueCloudMatcha from "../../content/recipes/blue-cloud-matcha.json";

// Add each new recipe file here (one import per file).

// Add each new recipe file here (one import per file).
export const RECIPE_FILES: unknown[] = [icedHojichaCheeseCream, hotHojichaLatte, icedHojichaLatte, persianBlueColdFoam, pinkDragonCloud, blueVanillaHojichaCloud, icedPeachMangoCreamTea, spicedMasala, matchaCheesecakeLatte, rafBananaBreadSaltedCaramel, hotChocolate, icedUbeCheeseCream, icedPinkMatchaCheeseCream, saffronFoamHotChocolate, saffronCloudHotChocolate, karakGingerChaiLatte, sourLemonadeAnyPuree, lycheePetalMojito, icedMatchaNoAddedSugar, icedMontBlanc, icedChocolateFoamEspresso, blueCloudMatcha];
