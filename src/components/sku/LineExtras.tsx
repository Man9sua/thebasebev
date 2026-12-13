import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import { PRODUCTS } from "@/data/products";
import { skuPagesForLine } from "@/lib/sku-pages";
import styles from "./LineExtras.module.css";
import { ChevronRight } from "@/components/site/Icons";

// Shared lower blocks of every line page (relaunch spec, point 5): matcha base vs
// pure matcha, ingredients and certificates, custom flavour, related lines.
const GROUPS: readonly (readonly string[])[] = [
  ["matcha", "chocolate", "chai-latte", "raf-coffee", "cream-latte", "tea", "colour-collection"],
  ["frappe", "milkshake", "iced-tea", "cordial", "electrolyte"],
  ["sugar-syrup", "sauce", "topping", "garnish", "puree", "jam"],
  ["sugar-free", "add-ons", "vending", "at-home"],
];

function related(line: string) {
  const group = GROUPS.find((items) => items.includes(line)) ?? [];
  const others = [...group.filter((slug) => slug !== line), ...GROUPS.flat().filter((slug) => !group.includes(slug))];
  return others.slice(0, 4).flatMap((slug) => PRODUCTS.filter((product) => product.slug === slug));
}

// Lines without a drink photo yet (no og image): the related card shows the name only.
const NO_PHOTO = new Set(["sauce", "puree", "add-ons"]);

function shared(values: (string | null)[]) {
  const unique = [...new Set(values.filter((value): value is string => Boolean(value)))];
  return unique.length === 1 ? unique[0] : null;
}

export function LineExtras({ line, name }: { line: string; name: string }) {
  const pages = skuPagesForLine(line);
  const ingredients = shared(pages.map((page) => page.content.ingredients));
  const allergens = shared(pages.map((page) => page.content.allergens));
  const specSheet = shared(pages.map((page) => page.specSheet));

  return (
    <div className={styles.wrap}>
      {line === "matcha" && (
        <section className={styles.section} aria-labelledby="matcha-types">
          <h2 id="matcha-types" className={styles.title}>Matcha base or pure matcha</h2>
          <div className={styles.compare}>
            <article>
              <h3>Matcha latte base</h3>
              <p>A ready premix with added vitamins; it contains milk protein. Steam 20 g with 200 ml of milk to 65 °C, or shake with 150 ml of cold milk over ice. 25 cups from a 500 g pouch.</p>
              <a href="#flavours">See matcha base flavours <ChevronRight className="ds-chevron" /></a>
            </article>
            <article>
              <h3>Pure matcha powder</h3>
              <p>Matcha without premix ingredients, dosed by the barista: Matcha Pure 500 g in this line and the 100 g tin in the Colour Collection. Its dose is not the base dose; the Colour Collection recipe uses 2 g of matcha with 30 ml of water at 80 °C, then 200 ml of milk.</p>
              <SiteLink href="/matcha/matcha-pure-500g">Matcha Pure 500 g <ChevronRight className="ds-chevron" /></SiteLink>{" "}
              <SiteLink href="/colour-collection">Colour Collection tin <ChevronRight className="ds-chevron" /></SiteLink>
            </article>
          </div>
        </section>
      )}

      <section className={styles.section} aria-labelledby={`specs-${line}`}>
        <h2 id={`specs-${line}`} className={styles.title}>Ingredients, allergens and certificates</h2>
        <dl className={styles.specs}>
          <div><dt>Ingredients</dt><dd>{ingredients ?? "Listed on each flavour page and the spec sheet. Coming soon."}</dd></div>
          <div><dt>Allergens</dt><dd>{allergens ?? "Listed on each flavour page and the spec sheet. Coming soon."}</dd></div>
          <div><dt>Certificates</dt><dd>{SITE_FACTS.certificates.join(", ")}. {SITE_FACTS.factory}. <SiteLink href="/certificates">See certificates</SiteLink></dd></div>
          <div><dt>Spec sheet PDF</dt><dd>{specSheet ? <a href={specSheet} download>Download spec sheet</a> : "Coming soon"}</dd></div>
        </dl>
      </section>

      <section className={`${styles.section} ${styles.custom}`} aria-labelledby={`custom-${line}`}>
        <div>
          <h2 id={`custom-${line}`} className={styles.title}>Need your own {name.toLowerCase()} flavour?</h2>
          <p>Our lab develops a custom flavour for your menu or your brand, then our factory makes it. Lead time from 15 days, no minimum order.</p>
        </div>
        <SiteLink href="/rnd#rnd-form" className="ds-btn-primary">Brief our lab</SiteLink>
      </section>

      <section className={styles.section} aria-labelledby={`related-${line}`}>
        <h2 id={`related-${line}`} className={styles.title}>Related lines</h2>
        <ul className={styles.related}>
          {related(line).map((product) => (
            <li key={product.slug}>
              <SiteLink href={product.route}>
                {/* eslint-disable-next-line @next/next/no-img-element -- 128 px thumbnails ship pre-sized */}
                {!NO_PHOTO.has(product.slug) ? <img src={`/images/menu-${product.slug}.webp`} alt="" width={72} height={72} loading="lazy" decoding="async" /> : <span className={styles.letter} aria-hidden="true">{product.name.slice(0, 1)}</span>}
                <span>{product.name}</span>
              </SiteLink>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
