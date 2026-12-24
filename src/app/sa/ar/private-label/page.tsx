import type { Metadata } from "next";
import Link from "next/link";

import { ArabicShell, arabicStyles as s } from "@/components/arabic/ArabicShell";
import { SITE_FACTS } from "@/content/site-facts";
import { arabicMetadata } from "@/lib/arabic-metadata";
import { arabicPath } from "@/lib/arabic-pages";

export const metadata: Metadata = arabicMetadata("private-label");

const STEPS = [
  {
    title: "الفكرة والتركيبة",
    body: "تصف المشروب الذي تريده: الطعم، تكلفة الكوب المستهدفة، وطريقة التحضير في البار. يضع فريقنا التقني التركيبة.",
  },
  {
    title: "العينات",
    body: "نرسل عينات للتجربة في مقهاك. التعديلات على الحلاوة أو شدة النكهة أو القوام تتم في هذه المرحلة.",
  },
  {
    title: "التعبئة والملصق",
    body: "تختار العبوة والوزن، ويُطبع الملصق باسم علامتك مع البيانات التي يتطلبها السوق السعودي.",
  },
  {
    title: "الإنتاج",
    body: "الإنتاج في مصنعنا في الإمارات، والتسليم من 15 يوماً.",
  },
];

export default function ArabicPrivateLabel() {
  return (
    <ArabicShell slug="private-label">
      <section className={s.hero}>
        <h1 className={s.h1}>التصنيع باسم علامتكم التجارية</h1>
        <p className={s.lede}>
          ننتج مكوّنات المشروبات بعلامتكم: التركيبة والعبوة والملصق لكم، والإنتاج والشهادات علينا.
          الخيار نفسه مفتوح أمام السلاسل التي تريد مشروباً لا يوجد عند غيرها، وأمام الموزّعين الذين
          يبنون علامة خاصة بهم.
        </p>
      </section>

      <section>
        <h2 className={s.h2}>كيف تسير العملية</h2>
        <div className={s.cards}>
          {STEPS.map((step, index) => (
            <article key={step.title} className={s.card}>
              <h3 className={s.h3}>
                {index + 1}. {step.title}
              </h3>
              <p className={s.p}>{step.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section>
        <h2 className={s.h2}>الشروط</h2>
        <ul className={s.list}>
          <li>الحد الأدنى 500 كجم لكل منتج جديد يُطوَّر خصيصاً لكم.</li>
          <li>منتجات الكتالوج الجاهزة لا حد أدنى لها: تُطلب من عبوة واحدة.</li>
          <li>تطوير التركيبة والعينات قبل أي التزام بالإنتاج.</li>
          <li>
            الإنتاج تحت شهادات <span className={s.ltr}>{SITE_FACTS.certificates.join(", ")}</span>
          </li>
          <li>التعاقد والفوترة في المملكة عبر الموزّع المعتمد.</li>
        </ul>
      </section>

      <section>
        <h2 className={s.h2}>ابدأ بوصف المنتج</h2>
        <p className={s.p}>
          أرسل لنا المشروب والعبوة والكمية الشهرية التقريبية والسوق الذي تبيع فيه. نعود إليك بتركيبة
          مقترحة وتكلفة تقديرية للكوب.
        </p>
        <div className={s.actions}>
          <Link className={s.primary} href={arabicPath("samples")}>
            أرسل طلبك
          </Link>
          <Link className={s.secondary} href={arabicPath("contacts")}>
            بيانات التواصل
          </Link>
        </div>
      </section>
    </ArabicShell>
  );
}
