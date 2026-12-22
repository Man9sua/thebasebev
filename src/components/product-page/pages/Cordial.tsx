import { LINE_NUTRITION } from "@/data/line-nutrition";
import { Fragment, type CSSProperties } from "react";
import {
  Faq,
  FlavourEnquiryLink,
  Hero,
  Inside,
  Responsive,
  Section,
  Shelf,
  Stats,
  Steps,
  cx,
  productPageStyles as styles,
} from "../blocks";
import type { ProductPageProps } from "../types";
import local from "./Cordial.module.css";
import { ChevronRight } from "@/components/site/Icons";


const nutrition = LINE_NUTRITION["cordial"];

const mix = [
  { label: <Responsive desktop="Sweet and sour mix" mobile="Base" />, value: "15 g", base: true },
  { label: "Purée or syrup", value: "20–25 ml" },
  { label: "Sparkling water", value: "150 ml" },
  { label: "Ice", value: "150 g" },
];

const faq = [
  {
    q: "Why switch from house-made syrups?",
    a: "No prep hours and no stove. Every cup has the same sweetness, so the bar team only builds the drink.",
  },
  { q: "Does it need a fridge after opening?", a: "No. Close the pouch and keep it in a dry place below 25 °C." },
  {
    q: "Can I use it in a draft cocktail system?",
    a: "Yes. Dissolve it in water at the same ratio and fill the keg. Check the dilution with your equipment supplier.",
  },
  { q: "How many cups from one pouch?", a: "33 cups of 12 oz from a 500 g pouch." },
  { q: "Can I use still water?", a: "Yes. Still water makes a lemonade-style drink, sparkling water a soda." },
  { q: "Does it work in alcohol-free mocktails?", a: "Yes, it is built for that. Mix with soda, tonic or iced tea." },
  { q: "Is it Halal?", a: "Yes. Produced in the UAE under HACCP and ISO 22000:2018, Halal certified." },
  {
    q: "Are there more flavours?",
    a: "Yes. Ask your distributor for the full cordial range or a flavour made for your menu.",
  },
  {
    q: "Where can I buy it in my country?",
    a: "Through our distributors in 17 countries. Find yours on the Distributors page.",
  },
];

export function CordialPage({ product, assets }: ProductPageProps) {

  return (
    <main id="main"
      className={styles.page}
      style={
        {
          "--pp-bg": "#f4f4f4",
          "--pp-hero-bg": "#93A6C0",
          "--pp-hero-lead": "#1E2633",
        } as CSSProperties
      }
    >
      <Hero
        slug={product.slug}
        title="Cordial"
        lead={{
          desktop:
            "Mojitos, lemonades and mocktails without fresh fruit or house syrups. Add sparkling water, ice and a garnish, and the bar runs the same drink all year.",
          mobile: "Mojitos, lemonades and mocktails without fresh fruit or house syrups.",
        }}
      />

      <Section title="Made for service" label="Made for service">
        <Stats
          items={[
            { value: "30 sec", label: "Preparation time" },
            { value: "33 cups", label: "From one 500 g pouch" },
            { value: "12 oz", label: "Per serving" },
            { value: "18 months", label: "Shelf life" },
            { value: "No prep", label: "No juicing, no muddling, no syrup cooking" },
            { value: "Room temp", label: "No fridge before opening" },
          ]}
        />
      </Section>


      <Section title="How to prepare" label="How to prepare">
        <Steps
          items={[
            { label: "Sparkling water", value: "150 ml" },
            { label: "Base", value: "15 g" },
            { label: "Stir", value: "10 sec" },
            { label: "Ice", value: "150 g" },
            { label: "Cup", value: "12 oz", dark: true },
          ]}
        />
        <p className={cx(styles.side, styles.desktopOnly)}>
          Mix the base with sparkling water, stir for 10 seconds and pour over ice.
        </p>
      </Section>

      <section className={local.mix} aria-labelledby="cordial-mix-title">
        <div className={local.mixBand}>
          <div className={local.mixHead}>
            <h2 id="cordial-mix-title" className={cx(styles.title, local.mixTitle)}>
              Sweet and sour mix
            </h2>
            <p className={local.mixText}>
              <Responsive
                desktop="A neutral cordial base. Add any purée or syrup you already use, and it becomes your own lemonade or mojito."
                mobile="A neutral base. Add any purée or syrup and it becomes your own lemonade or mojito."
              />
            </p>
          </div>
          <div className={local.formula}>
            {mix.map((part, i) => (
              <Fragment key={part.value}>
                {i > 0 && (
                  <span className={cx(local.plus, styles.desktopOnly)} aria-hidden="true">
                    +
                  </span>
                )}
                <div className={cx(local.part, part.base && local.partBase)}>
                  <span className={local.partLabel}>{part.label}</span>
                  <span className={local.partValue}>{part.value}</span>
                </div>
              </Fragment>
            ))}
          </div>
        </div>
        <FlavourEnquiryLink className={cx(styles.textLink, styles.mobileOnly)}>
          Your own flavour: talk to R&amp;D <ChevronRight className="ds-chevron" />
        </FlavourEnquiryLink>
      </section>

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

      <Faq items={faq} line="Ready to try it at your bar?" />
    </main>
  );
}
