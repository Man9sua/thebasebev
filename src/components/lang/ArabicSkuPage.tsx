import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import type { ArabicSku } from "@/data/ar-sku";
import { formatShopMoney, withVat } from "@/lib/shop-payment";
import type { SkuPage } from "@/lib/sku-pages";
import styles from "./ArabicSkuPage.module.css";

const cupsOf = (value: string | null | undefined) => value?.match(/\d+/)?.[0] ?? null;

/** A product page in Arabic: the text is written in Arabic, the numbers come from the product data. */
export function ArabicSkuPage({ sku, page }: { sku: ArabicSku; page: SkuPage }) {
  const { content } = page;
  const front = page.gallery[0].src;
  const cups = sku.showDose ? cupsOf(content.numbers.cupsPerPack) : null;
  const price = page.unitAmount === null ? null : formatShopMoney(withVat(page.unitAmount));
  const ask = `${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent(`مرحباً، أريد عينة من ${sku.h1}`)}`;
  return (
    <main id="main" className={styles.page}>
      <nav className={styles.crumbs} aria-label="مسار التنقل">
        <SiteLink href="/ae/ar">الرئيسية</SiteLink>
        <span aria-hidden="true">‹</span>
        <SiteLink href="/ae/ar/chai-latte">شاي كرك وشاي لاتيه</SiteLink>
        <span aria-hidden="true">‹</span>
        <span aria-current="page">{sku.h1}</span>
      </nav>
      <section className={styles.top}>
        {front && (
          // eslint-disable-next-line @next/next/no-img-element -- pre-sized pack shot
          <img className={styles.pack} src={front} alt={sku.h1} width={720} height={960} />
        )}
        <div className={styles.text}>
          <h1>{sku.h1}</h1>
          {sku.intro.map((line) => <p key={line}>{line}</p>)}
          <dl className={styles.numbers}>
            {price && <div><dt>السعر</dt><dd><bdi>{price}</bdi> شامل الضريبة</dd></div>}
            {cups && <div><dt>أكواب في العبوة</dt><dd>{cups}</dd></div>}
            {sku.showDose && <div><dt>الجرعة</dt><dd>25 غ للكوب</dd></div>}
            <div><dt>التحضير</dt><dd>30 ثانية</dd></div>
            <div><dt>مدة الصلاحية</dt><dd>18 شهراً</dd></div>
          </dl>
          <div className={styles.actions}>
            <a className={styles.primary} href={ask} rel="noopener">اطلب عينة مجانية</a>
            <SiteLink className={styles.secondary} href={page.path}>اطلب الآن (English)</SiteLink>
          </div>
        </div>
      </section>
      {sku.steps.length > 0 && (
        <section className={styles.block}>
          <h2>طريقة التحضير</h2>
          <ol>{sku.steps.map((step) => <li key={step}>{step}</li>)}</ol>
        </section>
      )}
      {sku.ingredients && (
        <section className={styles.block}>
          <h2>المكوّنات</h2>
          <p>{sku.ingredients}</p>
        </section>
      )}
      <section className={styles.block}>
        <h2>أسئلة شائعة</h2>
        {sku.faq.map(({ q, a }) => (
          <details key={q} className={styles.faq}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
    </main>
  );
}
