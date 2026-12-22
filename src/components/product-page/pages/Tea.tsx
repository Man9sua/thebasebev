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
import s from "./Tea.module.css";


const nutrition = LINE_NUTRITION["tea"];

const faq = [
  {
    q: "Why instant tea instead of loose leaf?",
    a: "No brewing, steeping or straining. One sachet makes one cup or you scale it to a dispenser, and every cup tastes the same.",
  },
  {
    q: "Can I use it for iced tea and bottled drinks?",
    a: "Yes. It dissolves fully in cold water, so it works for iced tea, jugs and ready-to-drink recipes.",
  },
  {
    q: "Can I serve it hot?",
    a: "Yes. Pour 200 ml of hot water over one sachet and stir.",
  },
  { q: "How many cups from one pack?", a: "20 cups: 20 sachets of 1 g each." },
  {
    q: "Is there sugar inside?",
    a: "No. Only instant tea, 3 kcal per cup. Add sugar, honey or syrup to taste.",
  },
  {
    q: "Can I make tea with milk?",
    a: "Yes. Dissolve the sachet in a little hot water, then top with steamed milk.",
  },
  {
    q: "Does it stay fresh after opening?",
    a: "Each sachet is sealed, so the pack stays fresh until the last cup.",
  },
  {
    q: "Is it Halal?",
    a: "Yes. Produced in the UAE under HACCP and ISO 22000:2018, Halal certified.",
  },
  {
    q: "Where can I buy it in my country?",
    a: "Through our distributors in 17 countries. Find yours on the Distributors page.",
  },
];

export function TeaPage({ product, assets }: ProductPageProps) {

  return (
    <main id="main"
      className={styles.page}
      style={
        {
          "--pp-bg": "#f4f4f4",
          "--pp-hero-bg": "#121212",
          "--pp-hero-title": "#F6F6F4",
          "--pp-hero-lead": "#c6c6c6",
        } as CSSProperties
      }
    >
      <Hero
        slug={product.slug}
        title="Tea"
        lead={{
          desktop:
            "Instant black, green and jasmine tea in single sachets. One gram, one cup: no brewing, no steeping, the same taste every time.",
          mobile:
            "Instant black, green and jasmine tea. One gram, one cup, no brewing.",
        }}
      />

      <Section title="Made for service" label="Made for service">
        <Stats
          className={s.stats}
          items={[
            { value: "30 sec", label: "Preparation time" },
            { value: "1 g", label: "One sachet, one cup" },
            { value: "8 oz", label: "Per serving" },
            { value: "18 months", label: "Shelf life" },
            {
              value: "No brewing",
              label: "No tea bags, no steeping, no leaves",
            },
            { value: "3 kcal", label: "Per cup, no sugar" },
          ]}
        />
      </Section>


      <Section title="How to prepare" label="How to prepare">
        <Steps
          className={s.steps}
          items={[
            { label: "Hot water", value: "200 ml" },
            { label: "Sachet", value: "1 g" },
            { label: "Stir", value: "10 sec" },
            {
              label: "Serve",
              value: <span className={s.small}>Hot or iced</span>,
            },
            { label: "Cup", value: "8 oz", dark: true },
          ]}
        />
        <p className={cx(styles.side, styles.desktopOnly)}>
          Pour 200 ml of hot water over one sachet and stir. For iced tea,
          dissolve in a little hot water and pour over ice. Add fruit, herbs or
          syrup for a signature tea.
        </p>
      </Section>

      <Inside
        sets={nutrition}
        side={
          <>
            <Info
              title="One ingredient"
              text="Instant black tea. No sugar, no sweeteners, no colours."
              mobile={
                <>
                  <b style={{ color: "#2F4A2A" }}>One ingredient:</b> instant
                  black tea.
                </>
              }
              background="#EEF4E9"
              titleColor="#2F4A2A"
              textColor="#2A3A2C"
            />
            <Shelf
              value="18 months"
              text="Store in a cool, dry place below 25 °C, away from direct sunlight."
              mobileText="Below 25 °C, dry place, no direct sun."
              certifications="HACCP, ISO 22000:2018, Halal, Made in the UAE"
              specHref={assets.specification}
            />
          </>
        }
      />

      <Faq items={faq} />
    </main>
  );
}
