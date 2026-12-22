import type { CSSProperties } from "react";
import { Faq, Hero, Section, Stats, productPageStyles as styles } from "../blocks";
import type { ProductPageProps } from "../types";
import { UseCards, rangeStyles } from "./Range";
import local from "./AddOns.module.css";

const menuMap = [
  { drink: "Espresso and milk", serves: "Latte, cappuccino, flat white", add: "Collagen, Magnesium" },
  { drink: "Chocolate", serves: "Hot and iced chocolate, mocha", add: "Glycine, Magnesium" },
  { drink: "Matcha", serves: "Matcha latte", add: "Collagen, Magnesium" },
  { drink: "Iced coffee", serves: "Iced espresso, cold brew, shakers", add: "Creatine, Electrolyte" },
  { drink: "Blended", serves: "Coffee and coffee-free coolers", add: "Creatine, Fiber, Glycine" },
  { drink: "Smoothies", serves: "Fruit and protein smoothies", add: "Electrolyte, Immunity, Fiber" },
  { drink: "Tea", serves: "Chamomile and herbal", add: "Glycine" },
];

const faq = [
  { q: "Do we need new recipes?", a: "No. Add-ons go into drinks already on your menu. One stick per drink, added at a fixed step." },
  { q: "Does it change the taste?", a: "Most add-ons are neutral or close to it. Electrolyte has a light raspberry salt note, glycine adds light sweetness." },
  {
    q: "Which drinks should not get add-ons?",
    a: "Electrolyte goes only into cold, non-dairy drinks. Glycine is for evening drinks without caffeine. Each add-on comes with a barista manual.",
  },
  { q: "Do you train our team?", a: "Yes. Every launch includes a menu map, barista manual and a short script for the till." },
  { q: "Can we sell it under our brand?", a: "Yes. Sticks are available as private label." },
];

export function AddOnsPage({ product }: ProductPageProps) {
  return (
    <main id="main" className={styles.page} style={{ "--pp-bg": "#f4f4f4" } as CSSProperties}>
      <Hero
        slug={product.slug}
        title={
          <>
            Functional
            <br /> add-ons
          </>
        }
        lead={{
          desktop:
            "Seven pre-dosed sticks for drinks already on your menu. One stick per drink, no new recipes.",
          mobile: "Seven pre-dosed sticks for drinks already on your menu. One stick per drink, no new recipes.",
        }}
      />

      <Section title="Made for service" label="Made for service">
        <Stats
          className={rangeStyles.stats6}
          columns={6}
          items={[
            { value: "7", label: "Functional add-ons" },
            { value: "1 stick", label: "Per drink" },
            { value: "1–5 g", label: "Pre-dosed sticks" },
            { value: "No new recipes", label: "Goes into drinks you already serve" },
            { value: "Upsell", label: "One extra line on every bill" },
            { value: "Your label", label: "Private label available" },
          ]}
        />
      </Section>

      <Section
        title="Menu map"
        side="Which add-on goes into which drink. Every launch comes with this map, a barista manual and a script for the till."
        label="Menu map"
        className={local.mapSection}
      >
        <ul className={local.map}>
          {menuMap.map((row) => (
            <li key={row.drink} className={local.row}>
              <span className={local.drink}>{row.drink}</span>
              <span className={local.serves}>{row.serves}</span>
              <span className={local.add}>{row.add}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="How to add" label="How to add" className={styles.desktopOnly}>
        <UseCards
          items={[
            { label: "Pick", value: "1 stick", text: "Choose the add-on for the drink from the menu map" },
            { label: "Dissolve", value: "In the liquid", text: "Into milk, water or juice before ice or blending" },
            { label: "Stir", value: "Serve", text: "Stir until fully dissolved, then finish as usual" },
          ]}
        />
      </Section>

      <Faq items={faq} line={null} distributor={false} mobileLimit={99} />
    </main>
  );
}
