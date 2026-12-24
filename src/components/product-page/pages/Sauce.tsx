import type { CSSProperties } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import { Faq, Hero, Section, Stats, productPageStyles as styles } from "../blocks";
import type { ProductPageProps } from "../types";
import { NoteCards, UseCards, rangeStyles } from "./Range";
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

      <Section title="How much sauce to add to coffee" label="How much sauce to add to coffee">
        <NoteCards
          items={[
            { title: "Start with 10 g", text: "This is the dose of chocolate sauce in our 12 oz Bonbon Frappe. Taste it with your espresso and add 5 g at a time. When the taste is right, write the number on the recipe card." },
            { title: "Hot drinks", text: "Put the sauce into the cup and pour the espresso on it. Stir, then add the milk. The hot coffee dissolves the sauce and nothing stays on the bottom." },
            { title: "Cold drinks", text: "Draw lines on the inside of the glass, then add ice and the drink. For a frappe or a milkshake put the sauce into the blender with the milk." },
          ]}
        />
        <p className={styles.textLinks}><SiteLink href="/frappe">Frappe powder</SiteLink>, <SiteLink href="/milkshake">milkshake powder</SiteLink>, <SiteLink href="/chocolate">hot chocolate powder</SiteLink>, <SiteLink href="/sugar-free">sugar free flavours</SiteLink></p>
      </Section>

      <Section title="Sauce, syrup or powder" label="Sauce, syrup or powder">
        <NoteCards
          items={[
            { title: "Sauce", text: "Thick. It draws on the glass and on cream, so the guest sees it. Best for caramel and chocolate drinks and for desserts." },
            { title: "Syrup powder", text: "5 g for a drink. It dissolves without a trace and weighs less to ship. Best when you need only taste and sweetness." },
            { title: "Chocolate powder", text: "35 g and 200 ml of milk is a whole hot chocolate. Sauce adds chocolate to a coffee, powder makes the drink itself." },
          ]}
        />
      </Section>

      <Faq items={faq} line={null} distributor={false} mobileLimit={99} />
    </main>
  );
}
