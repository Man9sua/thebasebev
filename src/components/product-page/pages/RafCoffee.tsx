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
  productPageStyles as styles,
} from "../blocks";
import type { ProductPageProps } from "../types";



const nutrition = LINE_NUTRITION["raf-coffee"];

const faq = [
  {
    q: "Do I need fresh cream?",
    a: "No. The base replaces cream. Add milk, steam it and you get the thick, velvety raf texture without perishable cream in stock.",
  },
  {
    q: "Will it slow down the morning rush?",
    a: "No. One shot, one scoop, one steam: about a minute per cup, the same as a latte.",
  },
  {
    q: "Does the foam hold for delivery?",
    a: "Yes, the foam stays stable on the way to the guest. Use a lid with a small vent.",
  },
  { q: "How many cups from one pouch?", a: "25 cups of 8 oz from a 500 g pouch." },
  { q: "Can I use plant or lactose-free milk?", a: "Yes. Oat, almond and lactose-free milk all steam well with the base." },
  { q: "Capsule or soluble espresso?", a: "Both work. 20 ml of espresso from any source." },
  { q: "Does it contain milk?", a: "Yes, it contains milk protein." },
  { q: "Is it Halal?", a: "Yes. Produced in the UAE under HACCP and ISO 22000:2018, Halal certified." },
  {
    q: "Where can I buy it in my country?",
    a: "Through our distributors in 17 countries. Find yours on the Distributors page.",
  },
];


export function RafCoffeePage({ product, assets }: ProductPageProps) {

  return (
    <main id="main"
      className={styles.page}
      style={
        {
          "--pp-bg": "#f4f4f4",
          "--pp-hero-bg": "#D6C6A8",
          "--pp-hero-lead": "#2E261A",
        } as CSSProperties
      }
    >
      <Hero
        slug={product.slug}
        title="Raf coffee"
        lead={{
          desktop:
            "The velvety, ice-cream-like raf without fresh cream. Steam the base with milk and an espresso shot, ready in a minute.",
          mobile: "Velvety raf without fresh cream. Steam with milk and espresso, ready in a minute.",
        }}
      />

      <Section title="Made for service" label="Made for service">
        <Stats
          items={[
            { value: "1 min", label: "Preparation time" },
            { value: "25 cups", label: "From one 500 g pouch" },
            { value: "8 oz", label: "Per serving" },
            { value: "18 months", label: "Shelf life" },
            { value: "No cream", label: "Replaces fresh cream" },
            { value: "Any milk", label: "Dairy, plant or lactose-free" },
          ]}
        />
      </Section>


      <Section title="How to prepare" label="How to prepare">
        <Steps
          items={[
            { label: "Milk", value: "200 ml" },
            { label: "Base", value: "20 g" },
            { label: "Espresso", value: "20 ml" },
            { label: "Steam", value: "Creamy" },
            { label: "Cup", value: "8 oz", dark: true },
          ]}
        />
        <p className={`${styles.side} ${styles.desktopOnly}`}>
          Mix the base with milk and espresso, steam to 65 °C until creamy. Finish with chocolate, berries or spice.
        </p>
      </Section>

      <Inside
        sets={nutrition}
        side={
          <>
            <Info
              title="Allergens"
              text="Contains milk protein."
              mobile={
                <>
                  <b style={{ color: "#A10E13" }}>Allergens:</b> contains milk protein.
                </>
              }
              background="#ebebeb"
              titleColor="#A10E13"
              textColor="#3A2A2A"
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
