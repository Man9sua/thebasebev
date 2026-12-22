import { PRODUCT_ABOUT } from "@/data/product-about";
import styles from "./ProductAbout.module.css";

export function ProductAbout({ line, inColumn = false }: { line: string; inColumn?: boolean }) {
  const about = PRODUCT_ABOUT[line];
  if (!about) return null;
  return (
    <section className={inColumn ? `${styles.about} ${styles.inColumn}` : styles.about}>
      <h2>{about.title}</h2>
      <p>{about.text}</p>
    </section>
  );
}
