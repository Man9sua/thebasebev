import { HeroWithFlavours as ProductShopHero } from "../HeroWithFlavours";
import type { CSSProperties } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import { Faq, cx, productPageStyles as styles } from "../blocks";
import type { ProductPageProps } from "../types";
import local from "./AtHome.module.css";

const faq = [
  {
    q: "How do I make it at home?",
    a: "Each pouch has the recipe on the back and a QR code with video instructions. Most drinks need only milk or water.",
  },
  { q: "Can my café sell these?", a: "Yes. Order through your local The Base distributor and ask about shelf displays and price cards." },
  { q: "Where can I buy online?", a: "In the The Base online shop." },
];

export function AtHomePage({ product }: ProductPageProps) {
  return (
    <main id="main" className={styles.page} style={{ "--pp-bg": "#f4f4f4" } as CSSProperties}>
      <ProductShopHero slug={product.slug} title={<>Crafted for cafés,<br /> now at home</>}
        lead="The same café recipes in 150 g pouches. Guests pick one up with their coffee and make the drink at home in a minute." />

      <section className={local.till} aria-labelledby="at-home-till">
        <div className={local.tillInner}>
          <div className={local.tillCopy}>
            <h2 id="at-home-till" className={cx(styles.title, local.tillTitle)}>
              A shelf by
              <br /> the till
            </h2>
            <SiteLink href="/find-your-distributor" className={cx(styles.button, styles.red, local.tillButton, styles.desktopOnly)}>
              Stock it in your café
            </SiteLink>
          </div>
          <div className={local.tillCards}>
            {[
              { title: "For guests", text: "Take the café drink home. One pouch makes 5 to 10 drinks." },
              { title: "For your café", text: "A shelf next to the till. No extra staff, extra revenue per guest." },
              { title: "Display kit", text: "Ask your distributor about shelf stands and price cards." },
            ].map((card) => (
              <div key={card.title} className={local.tillCard}>
                <span className={local.tillCardTitle}>{card.title}</span>
                <span className={local.tillCardText}>{card.text}</span>
              </div>
            ))}
          </div>
          <SiteLink href="/find-your-distributor" className={cx(styles.button, styles.red, local.tillButton, styles.mobileOnly)}>
            Stock it in your café
          </SiteLink>
        </div>
      </section>

      <Faq items={faq} line={null} ownFlavour={false} distributor={false} />
    </main>
  );
}
