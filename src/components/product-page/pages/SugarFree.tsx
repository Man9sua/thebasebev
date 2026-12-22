import type { CSSProperties } from "react";
import {
  Hero,
  Section,
  Stats,
  Steps,
  cx,
  productPageStyles as styles,
  type Question,
} from "../blocks";
import type { ProductPageProps } from "../types";
import { PlainFaq, ShelfCard, SimpleInside, TryBand, jamStyles as j, type Fact } from "./Jam";
import s from "./SugarFree.module.css";

const facts: Fact[] = [
  { label: "Calories", value: "1 kcal" },
  { label: "Total fat", value: "0 g" },
  { label: "Sodium", value: "4 mg" },
  { label: "Total carbohydrates", value: "0.6 g" },
  { label: "Dietary fibre", value: "0.4 g" },
  { label: "Total sugar", value: "0 g" },
  { label: "Protein", value: "0 g" },
];

const faq: Question[] = [
  {
    q: "Does it change our recipe dose weights?",
    a: "No. One 1 g sachet goes into a standard 150 ml milk drink. The rest of the recipe stays the same.",
  },
  {
    q: "Is there a bitter aftertaste?",
    a: "No sweeteners are used, so there is no sweetener aftertaste. The sachet adds flavour only. Guests sweeten to taste if they want to.",
  },
  {
    q: "How does this help our menu?",
    a: "Guests who avoid sugar get a flavoured latte, tea or cold drink, and you do not need a second line of sugar-free syrups.",
  },
  {
    q: "What is in one pack?",
    a: "100 single sachets of 1 g. Each sachet is one drink, so there is no measuring and no open bottles.",
  },
  {
    q: "Can we get a flavour that is not on the list?",
    a: "Yes. Our R&D lab develops custom flavours for your menu or your own label.",
  },
];

export function SugarFreePage({ product }: ProductPageProps) {
  return (
    <main id="main"
      className={styles.page}
      style={
        {
          "--pp-bg": "#F6F6F6",
          "--pp-hero-lead": "#3A3835",
          "--mini-value": 30,
          "--step-m": "18px",
        } as CSSProperties
      }
    >
      <Hero
        slug={product.slug}
        title={
          <>
            Sugar
            <br className={styles.desktopOnly} /> free
          </>
        }
        lead={{
          desktop:
            "Ten flavours in single 1 g sachets. Add one to milk, coffee or tea for a flavoured drink with 0 g sugar and 1 kcal per serve.",
        }}
      />

      <Section className={cx(j.gap40, s.closer)} title="Made for service" label="Made for service">
        <Stats
          columns={6}
          className={cx(j.miniStats, s.serviceFacts)}
          items={[
            { value: "1 g", label: "One sachet per drink" },
            { value: "1 kcal", label: "Per serve" },
            { value: "0 g sugar", label: "No sweeteners added" },
            { value: "100", label: "Sachets per pack" },
            { value: "18 months", label: "Shelf life" },
            { value: "Below 25°C", label: "Dry storage, no fridge" },
          ]}
        />
      </Section>

      <Section
        className={cx(j.gap40, s.prep)}
        title="How to prepare"
        side="Also works in espresso drinks, tea and cold drinks."
        label="How to prepare"
      >
        <Steps
          className={j.tallSteps}
          items={[
            { label: "Milk", value: "150 ml" },
            { label: "Sachet", value: "1 g" },
            { label: "Steam", value: "Froth until smooth" },
            { label: "Cup", value: "6 oz", dark: true },
          ]}
        />
        <span className={cx(s.prepNote, styles.mobileOnly)}>Also works in espresso drinks, tea and cold drinks.</span>
      </Section>

      <SimpleInside
        caption="Per 1 g sachet"
        mobileCaption="Per 1 g sachet"
        facts={facts}
        side={
          <div className={j.sideCol}>
            <div className={j.note} style={{ background: "#f0f0f0" }}>
              <span className={j.noteHead} style={{ color: "#7A1F14" }}>
                Allergens
              </span>
              <span className={j.noteText} style={{ color: "#5A2A22" }}>
                May contain traces of milk.
              </span>
            </div>
            <ShelfCard
              text="Store in a cool, dry, clean place below 25°C, away from direct sunlight. Sealed sachets, no fridge needed."
              mobileText="Store below 25°C in a cool, dry place, away from direct sunlight. No fridge needed."
            />
          </div>
        }
      />

      <PlainFaq items={faq} />

      <TryBand
        text="Talk to our R&D team about a custom sugar-free flavour."
        style={{ "--try-bg": "#0E0E0E", "--try-sub": "#c6c6c6" } as CSSProperties}
      />
    </main>
  );
}
