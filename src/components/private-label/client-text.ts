import type { Translator } from "@/i18n/translate";
import { BATCH_DRINKS, FLAVOUR_KG, PACK_POUCHES, PACK_SIZES, packLabel } from "./batch";

// The calculator and the form run in the browser. They get ready words, so the dictionaries stay on the server.
export const batchText = (t: Translator) => ({
  outlets: t("Outlets"),
  cups: t("Cups of this drink a day in one outlet"),
  drink: t("Drink"),
  drinks: BATCH_DRINKS.map((item) => ({ grams: item.grams, name: `${t(item.name)}, ${t(`${item.grams} g`)}` })),
  size: t("Pack size"),
  sizes: PACK_SIZES.map((grams) => ({ grams, name: t(packLabel(grams)) })),
  sell: t("You sell {n} cups a day."),
  pack: t("Our base in your pack, {n} pouches", { n: PACK_POUCHES }),
  // {size} and {kg} are filled in the browser, when the visitor picks a pack.
  assumed: t("Calculated for {n} pouches of {size} ({kg} kg)", { n: PACK_POUCHES }),
  flavour: t("Your own flavour, {n} kg", { n: FLAVOUR_KG }),
  lasts: { day: t("lasts {n} day"), days: t("lasts {n} days"), months: t("lasts {n} months") },
  advice: {
    flavour: { title: t("Your own flavour makes sense"), text: t("You sell a batch well within its 18 months of shelf life.") },
    pack: { title: t("Start with our base in your pack"), text: t("The taste is ready, the pack is yours. Your own flavour comes when sales grow.") },
    ready: { title: t("Start with ready bases"), text: t("Order from one pack and make the drink yours with the recipe.") },
  },
  samples: t("Get free samples"),
  send: t("Send these numbers"),
});
export type BatchText = ReturnType<typeof batchText>;

const NEEDS = ["New drinks for our menu", "Our own flavour", "Your products in our pack", "Something else"];

export function briefText(t: Translator) {
  const [consentBefore, consentAfter] = t("I agree to the {privacy}.").split("{privacy}");
  return {
    // The value sent to the team stays English, whatever the visitor reads.
    needs: NEEDS.map((value) => ({ value, label: t(value) })),
    contact: Object.fromEntries(["Full name", "Company", "Email", "Phone / WhatsApp"].map((label) => [label, t(label)])),
    need: t("What do you need?"),
    details: t("Outlets, country and the drinks you have in mind"),
    consentBefore, consentAfter,
    privacy: t("Privacy Policy"),
    send: t("Send"),
    done: t("Thank you. We have your request and will write to you."),
  };
}
export type BriefText = ReturnType<typeof briefText>;
