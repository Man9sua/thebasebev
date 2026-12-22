import { LINE_NUTRITION } from "@/data/line-nutrition";
import type { CSSProperties } from "react";
import {
  Faq,
  Hero,
  Inside,
  Section,
  Shelf,
  Stats,
  Steps,
  productPageStyles as styles,
} from "../blocks";
import type { ProductPageProps } from "../types";
import local from "./IcedTea.module.css";


const nutrition = LINE_NUTRITION["iced-tea"];

const faq = [
  {
    q: "Will it replace batch brewing?",
    a: "Yes. You make each cup to order, so there is no brewed tea left at the end of the day.",
  },
  { q: "Does it go cloudy over ice?", a: "No. It dissolves fully in cold water and stays clear in the cup." },
  {
    q: "Are the flavours natural?",
    a: "Peach uses nature-identical flavour, lemon comes from natural lemon extract. Full list in the specification.",
  },
  { q: "How many cups from one pouch?", a: "25 cups of 12 oz from a 500 g pouch." },
  { q: "Can I make it hot?", a: "Yes. Use 150 ml of hot water and skip the ice." },
  { q: "Can I use sparkling water?", a: "Yes. Dissolve the base in a little still water first, then top with soda." },
  { q: "Is it Halal?", a: "Yes. Produced in the UAE under HACCP and ISO 22000:2018, Halal certified." },
  { q: "Is there a no-sugar version?", a: "Yes, ask your distributor about the No Added Sugar base." },
  {
    q: "Where can I buy it in my country?",
    a: "Through our distributors in 17 countries. Find yours on the Distributors page.",
  },
];

export function IcedTeaPage({ product, assets }: ProductPageProps) {

  return (
    <main id="main"
      className={styles.page}
      style={
        {
          "--pp-bg": "#f4f4f4",
          "--pp-hero-bg": "#D8BB62",
          "--pp-hero-lead": "#2E2A1E",
        } as CSSProperties
      }
    >
      <Hero
        slug={product.slug}
        title="Iced tea"
        lead={{
          desktop:
            "Iced tea base for cafés. Nothing is brewed in advance, so nothing is poured away at close and every cup tastes the same as the first.",
          mobile: "Iced tea with no brewing and no batch poured away at close.",
        }}
      />

      <Section title="Made for service" label="Made for service">
        <Stats
          items={[
            { value: "30 sec", label: "Preparation time" },
            { value: "25 cups", label: "From one 500 g pouch" },
            { value: "12 oz", label: "Per serving" },
            { value: "18 months", label: "Shelf life" },
            { value: "No brewing", label: "No tea leaves, no batch waste" },
            { value: "Room temp", label: "No fridge before opening" },
          ]}
        />
      </Section>


      <Section title="How to prepare" label="How to prepare">
        <Steps
          className={local.steps}
          items={[
            { label: "Water", value: "150 ml" },
            { label: "Base", value: "20 g" },
            { label: "Stir", value: "10 sec" },
            { label: "Ice", value: "150 g" },
            { label: "Cup", value: "12 oz", dark: true },
          ]}
        />
        <p className={`${styles.side} ${styles.desktopOnly}`}>
          Dissolve the base in water, stir for 10 seconds, pour over ice. For a hot cup use hot water and skip the ice.
        </p>
      </Section>

      <Inside
        sets={nutrition}
        side={
          <Shelf
            value="18 months"
            text="Store in a cool, dry place below 25 °C, away from direct sunlight."
            mobileText="Below 25 °C, dry place, no direct sun."
            certifications="HACCP, ISO 22000:2018, Halal, Made in the UAE"
            specHref={assets.specification}
          />
        }
      />

      <Faq items={faq} />
    </main>
  );
}
