import { SiteLink } from "@/components/site/SiteLink";
import { formatInclVat } from "@/lib/shop-payment";
import { skuPagesForLine } from "@/lib/sku-pages";
import { LineExtras } from "./LineExtras";
import styles from "./SkuList.module.css";

// Every flavour of a line, linking to its SKU page. Shown on the line page.
export function SkuList({ line, name }: { line: string; name: string }) {
  const pages = skuPagesForLine(line);
  if (!pages.length) return <LineExtras line={line} name={name} />;
  return (
    <>
    <section id="flavours" className={styles.section} aria-labelledby={`sku-list-${line}`}>
      <h2 id={`sku-list-${line}`} className={styles.title}>{name}: all flavours</h2>
      <ul className={styles.grid}>
        {pages.map((page) => (
          <li key={page.path}>
            <SiteLink href={page.path} className={styles.card}>
              <span className={styles.name}>{page.content.flavour}</span>
              <span className={styles.meta}>{page.content.pack}</span>
              <span className={styles.price}>{page.unitAmount === null ? "Get price" : formatInclVat(page.unitAmount)}</span>
            </SiteLink>
          </li>
        ))}
      </ul>
    </section>
    <LineExtras line={line} name={name} />
    </>
  );
}
