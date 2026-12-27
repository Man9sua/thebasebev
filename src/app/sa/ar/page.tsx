import type { Metadata } from "next";
import Link from "next/link";

import { ArabicShell, SAUDI, SAUDI_AR, arabicStyles as s } from "@/components/arabic/ArabicShell";
import { SITE_FACTS } from "@/content/site-facts";
import { arabicMetadata } from "@/lib/arabic-metadata";
import { arabicPath } from "@/lib/arabic-pages";

export const metadata: Metadata = arabicMetadata("");

// Four, so the grid stays even on a phone as well as on a desktop. The lead
// time belongs in the text below, where it needs a sentence anyway.
const FIGURES = [
  { value: "+600", label: "نكهة في الكتالوج" },
  { value: "24", label: "خط منتجات" },
  { value: "+5000", label: "نقطة بيع" },
  { value: "26", label: "دولة نورّد إليها" },
];

export default function ArabicHome() {
  return (
    <ArabicShell slug="">
      <section className={s.hero}>
        <h1 className={s.h1}>مكوّنات مشروبات للمقاهي والسلاسل في السعودية</h1>
        <p className={s.lede}>
          ذا بيس مصنع في الإمارات ينتج بودرات المشروبات والبيوريه والصلصات للمقاهي والمطاعم وسلاسل
          القهوة. في المملكة العربية السعودية يتم التوريد والتواصل عبر {SAUDI_AR.company} في الرياض.
        </p>
        <div className={s.actions}>
          <Link className={s.primary} href={arabicPath("samples")}>
            اطلب عينات مجانية
          </Link>
          <a className={s.secondary} href={SAUDI.whatsapp.href}>
            تواصل عبر واتساب
          </a>
        </div>
      </section>

      <section>
        <div className={s.figures}>
          {FIGURES.map((figure) => (
            <div key={figure.label} className={s.figure}>
              <span className={s.figureValue}>{figure.value}</span>
              <span className={s.figureLabel}>{figure.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className={s.h2}>ماذا ننتج</h2>
        <div className={s.cards}>
          <article className={s.card}>
            <h3 className={s.h3}>بودرات المشروبات</h3>
            <p className={s.p}>
              ماتشا وشوكولاتة وفرابيه وميلك شيك وشاي مثلج ولاتيه بالكريمة. المشروب يُحضّر بخلط البودرة
              مع الحليب أو الماء، من دون معدات إضافية في البار.
            </p>
          </article>
          <article className={s.card}>
            <h3 className={s.h3}>بيوريه وصلصات</h3>
            <p className={s.p}>
              بيوريه الفواكه للمشروبات الباردة والكوكتيلات، وصلصات الشوكولاتة والكراميل والشوكولاتة
              البيضاء للتزيين والطبقات.
            </p>
          </article>
          <article className={s.card}>
            <h3 className={s.h3}>منتجات بعلامتكم</h3>
            <p className={s.p}>
              التركيبة والتعبئة والملصق باسم علامتكم التجارية، بإنتاج من مصنعنا في الإمارات. التفاصيل
              في صفحة <Link href={arabicPath("private-label")}>التصنيع باسمكم</Link>.
            </p>
          </article>
        </div>
      </section>

      <section>
        <h2 className={s.h2}>لماذا تعمل معنا المقاهي</h2>
        <ul className={s.list}>
          <li>الطلب من عبوة واحدة لأي منتج متوفر في الكتالوج.</li>
          <li>
            الحد الأدنى 500 كجم يسري فقط على منتج جديد نطوّره خصيصاً لكم، وليس على منتجات الكتالوج.
          </li>
          <li>
            شهادات <span className={s.ltr}>{SITE_FACTS.certificates.join(", ")}</span>، والإنتاج في
            مصنعنا الخاص في الإمارات.
          </li>
          <li>فريق تقني يطوّر لكم قائمة مشروبات كاملة: وصفات، تكلفة الكوب، وتدريب الباريستا.</li>
          <li>ورش عمل للمجموعات من 20 شخصاً فأكثر.</li>
          <li>التسليم من 15 يوماً، والشحن إلى المملكة عبر الموزّع المعتمد.</li>
        </ul>
      </section>

      <section>
        <h2 className={s.h2}>الخطوة التالية</h2>
        <p className={s.p}>
          أرسل لنا نوع المقهى وعدد الفروع والمشروبات التي تريد إضافتها، ونرسل لك عينات واقتراح قائمة.
          التواصل مع فريق الرياض مباشرة، والفوترة محلية.
        </p>
        <div className={s.actions}>
          <Link className={s.primary} href={arabicPath("samples")}>
            اطلب عينات مجانية
          </Link>
          <Link className={s.secondary} href={arabicPath("contacts")}>
            بيانات التواصل
          </Link>
        </div>
      </section>
    </ArabicShell>
  );
}
