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
import local from "./Topping.module.css";


const nutrition = LINE_NUTRITION["topping"];

const faq = [
  {
    q: "Will it clog a dispensing pump?",
    a: "No. Once whipped it holds its shape and pipes cleanly from a bag or a whipped-cream dispenser.",
  },
  {
    q: "Does it hold on hot drinks?",
    a: "Yes. It stays on top of a hot latte or chocolate instead of melting straight in.",
  },
  {
    q: "Can I freeze it for desserts?",
    a: "Yes, whipped topping can be frozen for cold desserts. Thaw in the fridge before serving.",
  },
  { q: "How many serves from one pouch?", a: "Yield depends on the recipe, whipping and final serving size. Ask your distributor for the recipe and specification for your topping." },
  { q: "How long does whipped topping keep?", a: "Keep it covered in the fridge and use it within the shift." },
  { q: "Can I use plant milk?", a: "Yes. Oat and almond milk whip well with the base." },
  { q: "Does it contain milk?", a: "Yes, it contains milk protein." },
  { q: "Is it Halal?", a: "Yes. Produced in the UAE under HACCP and ISO 22000:2018, Halal certified." },
  {
    q: "Where can I buy it in my country?",
    a: "Through our distributors in 17 countries. Find yours on the Distributors page.",
  },
];

export function ToppingPage({ product, assets }: ProductPageProps) {

  return (
    <main
      className={styles.page}
      style={
        {
          "--pp-bg": "#F6F4F0",
          "--pp-hero-bg": "#E6E1D3",
          "--pp-hero-lead": "#2E2C24",
        } as CSSProperties
      }
    >
      <Hero
        slug={product.slug}
        title="Toppings"
        lead={{
          desktop:
            "Whipped toppings and cheese foam without fresh cream. Whisk the base with milk for a stable topping in a minute.",
          mobile: "Whipped topping and cheese foam without fresh cream. Whisk with milk in a minute.",
        }}
      />

      <Section title="Made for service" label="Made for service">
        <Stats
          className={local.stats}
          items={[
            { value: "1 min", label: "Preparation time" },
            { value: "500 g", label: "Resealable pouch" },
            { value: "50 g", label: "Per serving" },
            { value: "18 months", label: "Shelf life" },
            { value: "No cream", label: "No fresh cream, no cream chargers" },
            { value: "Holds shape", label: "On hot and iced drinks" },
          ]}
        />
      </Section>


      <Section title="How to prepare" label="How to prepare">
        <Steps
          items={[
            { label: "Milk", value: "200 ml" },
            { label: "Base", value: "100 g" },
            { label: "Whisk", value: <span className={local.whisk}>20–30 sec</span> },
            { label: "Result", value: "Whipped topping", dark: true },
            { label: "Serve", value: "50 g", dark: true },
          ]}
        />
        <p className={cx(styles.side, styles.desktopOnly)}>
          Whisk 100 g of base with 200 ml of cold milk for 20–30 seconds until smooth and creamy. Yield depends on
          whipping and final serving size. Ask your distributor for your flavour’s recipe and specification.
        </p>
      </Section>

      <Inside
        className={local.inside}
        sets={nutrition}
        side={
          <>
            <div className={local.prepared}>
              <span className={local.preparedLabel}>
                One 50 g serve of whipped topping
              </span>
              <span className={local.preparedValue}>≈ 72 kcal</span>
              <span className={local.preparedText}>
                Made with whole milk. About 58 kcal from the base, 14 kcal from the milk.
              </span>
            </div>
            <Info
              title="Allergens"
              text="Contains milk protein."
              mobile={
                <>
                  <b style={{ color: "#A10E13" }}>Allergens:</b> contains milk protein.
                </>
              }
              background="#FBE7E7"
              titleColor="#A10E13"
              textColor="#3A2A2A"
            />
            <Shelf
              className={local.shelf}
              value="18 months"
              text="Store in a cool, dry place below 25 °C, away from direct sunlight."
              mobileText="Below 25 °C, dry place, no direct sun."
              specHref={assets.specification}
            />
          </>
        }
      />

      <Faq items={faq} />
    </main>
  );
}
