import { SiteLink } from "@/components/site/SiteLink";
import { PRODUCTS } from "@/data/products";
import { LINE_GROUPS, NO_PHOTO_LINES } from "@/lib/line-order";
import styles from "./LineExtras.module.css";
import type { CSSProperties } from "react";

// Shared lower blocks of every line page (relaunch spec, point 5): matcha base vs
// pure matcha, ingredients and certificates, custom flavour, related lines.

function related(line: string) {
  const group = LINE_GROUPS.find((items) => items.includes(line)) ?? [];
  const others = [...group.filter((slug) => slug !== line), ...LINE_GROUPS.flat().filter((slug) => !group.includes(slug))];
  return others.slice(0, 4).flatMap((slug) => PRODUCTS.filter((product) => product.slug === slug));
}



export function LineExtras({ line, name }: { line: string; name: string }) {

  return (
    <div className={styles.wrap}>
      <section className={`${styles.section} ${styles.custom}`} aria-labelledby={`custom-${line}`}>
        <div>
          <h2 id={`custom-${line}`} className={styles.title}>Need your own {name.toLowerCase()} flavour?</h2>
          <p>Our lab develops a custom flavour for your menu or your brand, then our factory makes it. Launch from 15 days, minimum order 500 kg per new product.</p>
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
                <span className={styles.relatedThumb} style={{ "--tint": `var(--line-${product.slug}-tint, var(--ds-cream))` } as CSSProperties}>{!NO_PHOTO_LINES.has(product.slug) ? <img src={`/images/menu-${product.slug}.webp`} alt="" width={72} height={72} loading="lazy" decoding="async" /> : <span className={styles.letter} aria-hidden="true">{product.name.slice(0, 1)}</span>}</span>
                <span>{product.name}</span>
              </SiteLink>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
