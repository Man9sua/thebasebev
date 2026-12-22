import type { CSSProperties } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import { Faq, Hero, Section, Stats, productPageStyles as styles } from "../blocks";
import type { ProductPageProps } from "../types";
import { UseCards, rangeStyles } from "./Range";
import { ChevronRight } from "@/components/site/Icons";

const faq = [
  { q: "Can I use it in cold drinks?", a: "Yes. The sauce mixes into cold milk and blends evenly in frappes and milkshakes." },
  { q: "Do I need to refrigerate it?", a: "Follow the storage instructions on your bottle. Request your flavour’s product specification for storage before and after opening." },
  { q: "Can you make a sauce under our brand?", a: "Yes. Private label and custom flavours are available through our R&D team." },
  { q: "Where can I buy it?", a: "Through your local The Base distributor. Contact our team and we will connect you." },
];

export function SaucePage({ product }: ProductPageProps) {
  return (
    <main id="main" className={styles.page} style={{ "--pp-bg": "#f4f4f4" } as CSSProperties}>
      <Hero
        slug={product.slug}
        title="Sauces"
        lead={{
          desktop:
            "Salted caramel, chocolate and white chocolate sauces for coffee, cold drinks and desserts. One bottle flavours the cup and finishes the glass.",
          mobile: "Salted caramel, chocolate and white chocolate sauces for coffee, cold drinks and desserts.",
        }}
      />

      <Section title="Made for service" label="Made for service">
        <Stats
          className={rangeStyles.stats6}
          columns={6}
          items={[
            { value: "1.89 L", label: "Squeeze bottle" },
            { value: "3", label: "Flavours" },
            { value: "Hot and cold", label: "Dissolves in both" },
            { value: "Drizzle", label: "Coffee and dessert finishing" },
            { value: "Storage", label: "See product specification" },
            { value: "Your label", label: "Private label available" },
          ]}
        />
      </Section>

      <Section title="Three ways to use it" label="Three ways to use it">
        <UseCards
          items={[
            { label: "Flavour", value: "To recipe", text: "Ask for your flavour’s recommended dose" },
            { label: "Garnish", value: "Drizzle", text: "Line the glass or finish on top of foam" },
            { label: "Dessert", value: "Topping", text: "Over ice cream, waffles and cakes" },
          ]}
        />
        <SiteLink href="/contacts" className={styles.textLink}>Request ingredients, storage and dosage specifications <ChevronRight className="ds-chevron" /></SiteLink>
      </Section>

      <Faq items={faq} line={null} distributor={false} mobileLimit={99} />
    </main>
  );
}
