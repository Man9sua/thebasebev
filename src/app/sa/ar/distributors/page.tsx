import type { Metadata } from "next";
import Link from "next/link";

import { ArabicCards, ArabicShell, SAUDI, arabicStyles as s } from "@/components/arabic/ArabicShell";
import { SITE_FACTS } from "@/content/site-facts";
import { arabicMetadata } from "@/lib/arabic-metadata";
import { arabicPath } from "@/lib/arabic-pages";

export const metadata: Metadata = arabicMetadata("distributors");

export default function ArabicDistributors() {
  return (
    <ArabicShell slug="distributors">
      <section className={s.hero}>
        <h1 className={s.h1}>التوزيع والشراكة</h1>
        <p className={s.lede}>
          نعمل مع موزّعين في {SITE_FACTS.distributorCountries} دولة، ونورّد إلى {SITE_FACTS.countries}{" "}
          دولة. في المملكة العربية السعودية التوزيع قائم، والشراكات الجديدة تُبنى حول المناطق
          والقنوات غير المغطاة.
        </p>
      </section>

      <section>
        <h2 className={s.h2}>ما نقدّمه للموزّع</h2>
        <ArabicCards
          items={[
            { title: "هامش حتى 40%", body: "أسعار جملة تتيح هامشاً يصل إلى 40%، مع أسعار منفصلة للكميات الكبيرة والسلاسل." },
            { title: "دعم فني", body: "تطوير قوائم المشروبات لعملائك، وصفات جاهزة، وتدريب الباريستا، وورش عمل للمجموعات من 20 شخصاً فأكثر." },
            { title: "مواد تسويقية", body: "صور المنتجات، الكتالوج، بطاقات الوصفات، ومحتوى جاهز للنشر، بالإنجليزية والعربية." },
            { title: "منتجات بعلامتك", body: "إمكانية بناء علامة خاصة بك على خطوطنا، بدل إعادة بيع العلامة نفسها التي يبيعها غيرك." },
          ]}
        />
      </section>

      <section>
        <h2 className={s.h2}>ما نحتاج معرفته منك</h2>
        <ul className={s.list}>
          <li>المنطقة والمدن التي تغطيها، والقنوات: مقاهٍ، مطاعم، فنادق، أو تجزئة.</li>
          <li>العلامات التي توزّعها اليوم، وحجم فريق المبيعات.</li>
          <li>وجود مستودع وشروط التخزين لديك.</li>
          <li>الكمية الشهرية التقريبية التي تتوقع البدء بها.</li>
        </ul>
      </section>

      <section>
        <h2 className={s.h2}>للتواصل بشأن التوزيع</h2>
        <p className={s.p}>
          راسل {SAUDI.email} أو واتساب{" "}
          <a className={s.ltr} href={SAUDI.whatsapp.href}>
            {SAUDI.phone.label}
          </a>
          ، واذكر المنطقة والقنوات التي تغطيها.
        </p>
        <div className={s.actions}>
          <a className={s.primary} href={`mailto:${SAUDI.email}`}>
            أرسل بريداً
          </a>
          <Link className={s.secondary} href={arabicPath("products")}>
            اطّلع على الخطوط
          </Link>
        </div>
      </section>
    </ArabicShell>
  );
}
