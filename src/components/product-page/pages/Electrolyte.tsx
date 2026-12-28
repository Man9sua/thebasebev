import type { CSSProperties } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import { Faq, Section, Stats, cx, productPageStyles as styles } from "../blocks";
import { HeroWithFlavours as ProductShopHero } from "../HeroWithFlavours";
import type { ProductPageProps } from "../types";
import { UseCards, rangeStyles } from "./Range";
import local from "./Electrolyte.module.css";

const formats = [
  { label: "Single serve", name: "5 g stick", text: "For cafés, gyms and retail. One stick per drink." },
  { label: "Bar format", name: "500 g pack", text: "For drink stations and juice bars. Dose with a scoop." },
  { label: "Bar format", name: "1 kg pack", text: "For high-volume outlets and chains." },
  { label: "Wholesale", name: "25 kg bulk", text: "For manufacturers and repackers, in 25 kg bags." },
] as const;

const stickStats = [
  { value: "1000 mg", label: "Sodium per stick" },
  { value: "200 mg", label: "Potassium" },
  { value: "60 mg", label: "Magnesium" },
  { value: "0 g", label: "Added sugar" },
  { value: "5", label: "Flavours" },
  { value: "Cold", label: "Water, juice, iced coffee" },
];

const preparation = [
  { label: "Dissolve", value: "5 g", text: "One stick into 300 to 500 ml of cold water or juice" },
  { label: "Stir or shake", value: "Until clear", text: "Before adding ice" },
  { label: "Add to menu", value: "Cold drinks", text: "Lemonades, smoothies, iced espresso" },
] as const;

const faq = [
  { q: "Where can I find ingredients and nutrition?", a: "Request the specification sheet for your chosen flavour from our team." },
  { q: "Can we add it to hot or milk drinks?", a: "No. Electrolytes work in cold, non-dairy drinks: water, juice, lemonades, smoothies and iced coffee." },
  { q: "What is the minimum order?", a: "None for catalogue formats: sticks, 500 g and 1 kg packs and 25 kg bulk bags ship from one pack. Under your brand: from 100 kg of sticks or 300 packs per flavour." },
  { q: "Can you produce it under our brand?", a: "Yes. Private label is available for sticks from 100 kg and for packs from 300 per flavour." },
  { q: "Where can I buy it?", a: "Through your local The Base distributor. Contact our team and we will connect you." },
];

export function ElectrolytePage({ product }: ProductPageProps) {
  return (
    <main id="main" className={styles.page} style={{ "--pp-bg": "#f4f4f4" } as CSSProperties}>
      <ProductShopHero slug={product.slug} title={product.name}
        lead="Electrolyte powder drink in five flavours. In single-serve sticks, bar packs and 25 kg bulk." />
      <Section title="In every stick" label="In every stick">
        <Stats className={cx(rangeStyles.stats6, local.stickStats)} columns={6} items={stickStats} />
      </Section>
      <Section title="Four formats" label="Formats">
        <div className={local.formats}>
          {formats.map((item, i) => (
            <div key={item.name} className={cx(local.format, i === 3 && local.bulk)}>
              <span className={cx(local.label, styles.desktopOnly)}>{item.label}</span>
              <span className={local.formatName}>{item.name}</span>
              <span className={local.text}>{item.text}</span>
            </div>
          ))}
        </div>
        <div className={local.privateLabel}>
          <div>
            <span className={local.privateTitle}>Private label from 100 kg of sticks</span>
            <span className={cx(local.text, styles.desktopOnly)}>Your brand on sticks, packs or bulk. Your flavour on request.</span>
          </div>
          <SiteLink href="/rnd#rnd-form" className={cx(styles.button, styles.outline)}>Talk to R&amp;D</SiteLink>
        </div>
      </Section>
      <Section title="How to prepare" label="How to prepare">
        <UseCards items={preparation} />
      </Section>
      <Faq items={faq} line={null} mobileDistributor mobileLimit={99} />
    </main>
  );
}
