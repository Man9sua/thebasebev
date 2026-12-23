import type { Metadata } from "next";
import Link from "next/link";

import { ArabicShell, arabicStyles as s } from "@/components/arabic/ArabicShell";
import { arabicMetadata } from "@/lib/arabic-metadata";
import { arabicPath } from "@/lib/arabic-pages";

export const metadata: Metadata = arabicMetadata("products");

/**
 * The lines, each with its catalogue name beside it.
 *
 * The Latin name stays on the card because that is what is printed on the
 * pack and written on an order: a buyer who asks for "فرابيه" and receives a
 * box labelled Frappe should not have to wonder whether it is the same thing.
 */
const LINES: readonly { ar: string; en: string; slug?: string }[] = [
  { ar: "ماتشا", en: "Matcha", slug: "matcha" },
  { ar: "شوكولاتة", en: "Chocolate", slug: "chocolate" },
  { ar: "فرابيه", en: "Frappe" },
  { ar: "ميلك شيك", en: "Milkshake" },
  { ar: "شاي مثلج", en: "Iced Tea" },
  { ar: "شاي", en: "Tea" },
  { ar: "تشاي لاتيه", en: "Chai Latte" },
  { ar: "لاتيه بالكريمة", en: "Cream Latte" },
  { ar: "قهوة راف", en: "Raf Coffee" },
  { ar: "رغوة باردة", en: "Cold Foam" },
  { ar: "بيوريه الفواكه", en: "Purées" },
  { ar: "صلصات", en: "Sauces" },
  { ar: "شراب مركّز", en: "Syrup" },
  { ar: "كورديال", en: "Cordial" },
  { ar: "مربى", en: "Jam" },
  { ar: "تزيين", en: "Garnish" },
  { ar: "بودرات نقية", en: "Pure Powders" },
  { ar: "بدون سكر", en: "Sugar Free" },
  { ar: "إضافات وظيفية", en: "Functional Add-ons" },
  { ar: "إلكتروليت", en: "Electrolyte" },
  { ar: "ماكينات البيع", en: "Vending" },
  { ar: "للمنزل", en: "At Home" },
];

export default function ArabicProducts() {
  return (
    <ArabicShell slug="products">
      <section className={s.hero}>
        <h1 className={s.h1}>خطوط الإنتاج</h1>
        <p className={s.lede}>
          أكثر من 600 نكهة موزّعة على خطوط إنتاج. كل خط متوفر بأوزان الجملة للمقاهي، ومعظم النكهات
          قابلة للتعديل: نسبة السكر، شدة النكهة، أو تركيبة خاصة بكم.
        </p>
      </section>

      <section>
        <h2 className={s.h2}>الخطوط</h2>
        <ul className={s.lines}>
          {LINES.map((line) => (
            <li key={line.en}>
              {line.slug ? <Link href={arabicPath(line.slug)}>{line.ar}</Link> : line.ar}
              <span className={s.lineLatin}>{line.en}</span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className={s.h2}>الأكثر طلباً في المقاهي</h2>
        <div className={s.cards}>
          <article className={s.card}>
            <h3 className={s.h3}>شوكولاتة بدون سكر مضاف</h3>
            <p className={s.p}>
              المنتج الأكثر مبيعاً لدينا. يعمل مع أي شراب أو إضافة، ويُحضّر بالحليب البقري أو النباتي،
              ساخناً أو بارداً.
            </p>
          </article>
          <article className={s.card}>
            <h3 className={s.h3}>قهوة راف ولاتيه بالكريمة</h3>
            <p className={s.p}>
              القاعدة لا تحتوي على قهوة: الباريستا يضيف الإسبريسو الطازج. درجة الحلاوة متوسطة، وتعمل
              مع الحليب النباتي.
            </p>
          </article>
          <article className={s.card}>
            <h3 className={s.h3}>فرابيه وميلك شيك</h3>
            <p className={s.p}>
              مشروبات باردة سريعة التحضير في الخلاط، مصمّمة لساعات الذروة وللقوائم الصيفية في
              المملكة.
            </p>
          </article>
        </div>
      </section>

      <section>
        <h2 className={s.h2}>الكتالوج الكامل</h2>
        <p className={s.p}>
          صفحات المنتجات التفصيلية مع الأوزان والوصفات متاحة على الموقع بالإنجليزية. يمكنك أيضاً طلب
          ملف الكتالوج بصيغة PDF من فريق الرياض.
        </p>
        <div className={s.actions}>
          <Link className={s.primary} href="/sa/shop">
            الكتالوج بالإنجليزية
          </Link>
          <Link className={s.secondary} href={arabicPath("samples")}>
            اطلب عينات
          </Link>
        </div>
      </section>
    </ArabicShell>
  );
}
