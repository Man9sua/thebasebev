import type { CSSProperties } from "react";
import { Faq, Hero, Section, Stats, productPageStyles as styles } from "../blocks";
import type { ProductPageProps } from "../types";
import { SiteLink } from "@/components/site/SiteLink";
import { NoteCards, UseCards, rangeStyles } from "./Range";

const faq = [
  { q: "How much purée do I need for one drink?", a: "20 to 30 ml. A 950 ml bottle makes 31 smoothies at 30 ml or 47 lemonades at 20 ml." },
  { q: "Where can I find ingredients?", a: "Request your flavour’s product specification for the full ingredients and allergens." },
  { q: "How do I store an opened bottle?", a: "Follow the storage instructions on your bottle. Request your flavour’s product specification for storage before and after opening." },
  { q: "Can you make a purée under our brand?", a: "Yes. Private label and custom flavours are available through our R&D team." },
  { q: "Where can I buy it?", a: "Through your local The Base distributor. Contact our team and we will connect you." },
];

export function PureePage({ product }: ProductPageProps) {
  return (
    <main id="main" className={styles.page} style={{ "--pp-bg": "#f4f4f4" } as CSSProperties}>
      <Hero
        slug={product.slug}
        title="Purées"
        lead={{
          desktop: "Seven fruit purées for smoothies, lemonades, iced teas, cocktails and desserts.",
          mobile: "Seven fruit purées for smoothies, lemonades, cocktails and desserts.",
        }}
      />

      <Section title="Made for service" label="Made for service">
        <Stats
          className={rangeStyles.stats6}
          columns={6}
          items={[
            { value: "950 ml", label: "Bottle" },
            { value: "7", label: "Flavours" },
            { value: "Real fruit", label: "Fruit pulp and natural colour" },
            { value: "Cold drinks", label: "Smoothies, lemonades, cocktails" },
            { value: "Shake", label: "Shake well before use" },
            { value: "Your label", label: "Private label available" },
          ]}
        />
      </Section>

      <Section title="Three ways to use it" label="Three ways to use it">
        <UseCards
          items={[
            { label: "Smoothie", value: "30 ml", text: "Blend with ice and milk or yogurt" },
            { label: "Lemonade or iced tea", value: "20–30 ml", text: "Pour into the glass, add ice and top up" },
            { label: "Dessert", value: "Topping", text: "Over ice cream, cheesecake and waffles" },
          ]}
        />
      </Section>

      <Section title="Which purée for which drink" label="Which purée for which drink">
        <NoteCards
          items={[
            { title: "Smoothies and shakes", text: "Mango, strawberry and coconut. Take 30 ml with ice and milk or yogurt. For a thicker shake add 30 g of milkshake powder." },
            { title: "Lemonades and iced tea", text: "Passion fruit, peach and raspberry. Pour 20 to 30 ml into the glass, add ice and top up with lemonade or iced tea." },
            { title: "Hot chocolate", text: "Strawberry. Put 20 g of purée in the cup and pour steamed hot chocolate on top. On our menu this drink is the Strawberry Choco Melt." },
          ]}
        />
        <p className={styles.textLinks}><SiteLink href="/milkshake">Milkshake powder</SiteLink>, <SiteLink href="/cordial">lemonade powder</SiteLink>, <SiteLink href="/iced-tea">iced tea powder</SiteLink>, <SiteLink href="/chocolate">hot chocolate powder</SiteLink></p>
      </Section>

      <Faq items={faq} line={null} distributor={false} mobileLimit={99} />
    </main>
  );
}
