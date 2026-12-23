import { PRODUCT_ABOUT } from "@/data/product-about";
import { translator, type LanguageCode } from "@/i18n/translate";
import styles from "./ProductAbout.module.css";

export function ProductAbout({ line, inColumn = false, lang = "en" }: { line: string; inColumn?: boolean; lang?: LanguageCode }) {
  const about = PRODUCT_ABOUT[line];
  if (!about) return null;
  const t = translator(lang);
  return (
    <section className={inColumn ? `${styles.about} ${styles.inColumn}` : styles.about}>
      <h2>{t(about.title)}</h2>
      <p>{t(about.text)}</p>
    </section>
  );
}
