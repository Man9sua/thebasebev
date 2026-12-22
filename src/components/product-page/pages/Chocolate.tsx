import { LINE_NUTRITION } from "@/data/line-nutrition";
import type { CSSProperties } from "react";
import {
  Faq,
  Hero,
  Info,
  Inside,
  Section,
  Shelf,
  Stats,
  Steps,
  cx,
  productPageStyles as styles,
} from "../blocks";
import type { ProductPageProps } from "../types";
import local from "./Chocolate.module.css";


const nutrition = LINE_NUTRITION["chocolate"];

const faq = [
  {
    q: "Can I use it in vending machines?",
    a: "Yes. The powder flows freely and does not clump in hoppers. Ask your distributor for the vending dosage.",
  },
  { q: "Will the cocoa separate in the cup?", a: "No. It dissolves fully when steamed with milk and stays smooth to the last sip." },
  {
    q: "Do I need milk for a rich taste?",
    a: "Milk gives the creamiest cup. With hot water it is lighter, closer to a classic cocoa.",
  },
  { q: "How many cups from one pouch?", a: "14 cups of 8 oz from a 500 g pouch, 35 g per cup." },
  { q: "Can I serve it iced?", a: "Yes. Shake 35 g with cold milk and pour over ice." },
  { q: "Is there a sugar-free version?", a: "Yes, Hot Chocolate No Sugar." },
  { q: "Does it work with plant milk?", a: "Yes. Oat and almond milk both steam well with it." },
  { q: "Is it Halal?", a: "Yes. Produced in the UAE under HACCP and ISO 22000:2018, Halal certified." },
  {
    q: "Where can I buy it in my country?",
    a: "Through our distributors in 17 countries. Find yours on the Distributors page.",
  },
];

export function ChocolatePage({ product, assets }: ProductPageProps) {

  return (
    <main id="main"
      className={styles.page}
      style={
        {
          "--pp-bg": "#f4f4f4",
          "--pp-hero-bg": "#4E3630",
          "--pp-hero-title": "#f2f2f2",
          "--pp-hero-lead": "#E6D8CF",
        } as CSSProperties
      }
    >
      <Hero
        slug={product.slug}
        title="Hot chocolate"
        lead={{
          desktop:
            "Rich, creamy hot chocolate for cafés, hotels and vending. Steam it with milk in winter, shake it over ice in summer: one pouch covers both menus.",
          mobile: "Cacao-rich base for cafés, hotels and vending. One pouch for the hot and the iced menu.",
        }}
      />

      <Section title="Made for service" label="Made for service">
        <Stats
          className={local.stats}
          items={[
            { value: "40 sec", label: "Preparation time" },
            { value: "14 cups", label: "From one 500 g pouch" },
            { value: "8 oz", label: "Per serving" },
            { value: "18 months", label: "Shelf life" },
            { value: "Natural taste", label: "No sweeteners, no artificial colours" },
            { value: "Hot or iced", label: "Steam wand or shaker" },
          ]}
        />
      </Section>


      <Section title="How to prepare" label="How to prepare">
        <Steps
          items={[
            { label: "Milk", value: "200 ml" },
            { label: "Base", value: "35 g" },
            { label: "Steam", value: "65 °C" },
            { label: "Froth", value: "Creamy" },
            { label: "Cup", value: "8 oz", dark: true },
          ]}
        />
        <p className={cx(styles.side, styles.desktopOnly)}>
          Mix the base with milk, steam to 65 °C and froth. Any milk works, including plant milk.
        </p>
      </Section>

      <Inside
        sets={nutrition}
        side={
          <>
            <Info
              title="No milk powder inside"
              text="Make it with plant milk for dairy-free guests."
              mobile={
                <>
                  <b style={{ color: "#5E3A2C" }}>No milk powder inside:</b> use plant milk for dairy-free guests.
                </>
              }
              background="#e9e9e9"
              titleColor="#5E3A2C"
              textColor="#3A2E2A"
            />
            <Shelf
              value="18 months"
              text="Store in a cool, dry place below 25 °C, away from direct sunlight."
              mobileText="Below 25 °C, dry place, no direct sun."
              certifications="HACCP, ISO 22000:2018, Halal, EAC, Made in the UAE"
              specHref={assets.specification}
            />
          </>
        }
      />

      <Faq items={faq} />
    </main>
  );
}
