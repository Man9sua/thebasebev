import type { CSSProperties } from "react";
import { MissingPage } from "@/components/site/MissingPage";
import { NotFoundSearch } from "@/components/site/NotFoundSearch";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteLink } from "@/components/site/SiteLink";
import { PRODUCTS } from "@/data/products";
import styles from "./not-found.module.css";

const LINES = ["matcha", "chocolate", "milkshake", "iced-tea"].flatMap((slug) => PRODUCTS.filter((product) => product.slug === slug));

export default function NotFound() {
  return (
    <MissingPage>
    <div className="tbb">
      <title>Page not found | The Base</title>
      <SiteHeader />
      <main id="main" className={styles.page}>
        <section className={styles.top}>
          <div className={styles.content}>
          <h1 className={styles.title}>Page not found</h1>
          <p>The page may have moved, or the address may be incorrect. Search the site or start from a product line.</p>
          <NotFoundSearch />
          </div>
          <div className={styles.pattern} aria-hidden="true" />
        </section>
        <ul className={styles.lines}>
          {LINES.map((line) => (
            <li key={line.slug}>
              <SiteLink href={line.route} className={styles.line} style={{ "--tint": `var(--line-${line.slug}-tint)` } as CSSProperties}>
                {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized drink cutout */}
                <img src={`/images/glass-${line.slug}-480.webp`} alt="" width={480} height={760} loading="lazy" />
                <span>{line.name}</span>
              </SiteLink>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </div>
    </MissingPage>
  );
}
