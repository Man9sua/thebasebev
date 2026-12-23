import type { Metadata } from "next";

import { ArabicShell, SAUDI, arabicStyles as s } from "@/components/arabic/ArabicShell";
import { ArabicSampleForm } from "@/components/arabic/ArabicSampleForm";
import { arabicMetadata } from "@/lib/arabic-metadata";

export const metadata: Metadata = arabicMetadata("samples");

export default function ArabicSamples() {
  return (
    <ArabicShell slug="samples">
      <section className={s.hero}>
        <h1 className={s.h1}>عينات مجانية</h1>
        <p className={s.lede}>
          نرسل عينات من الخطوط التي تهمّك لتجربتها في مقهاك قبل أي طلب. اكتب لنا نوع المنشأة
          والمشروبات التي تفكر في إضافتها، ونختار معك ما يستحق التجربة.
        </p>
      </section>

      <section>
        <ArabicSampleForm />
      </section>

      <section>
        <h2 className={s.h2}>ماذا يحدث بعد الإرسال</h2>
        <ul className={s.list}>
          <li>يتواصل معك فريق الرياض لتأكيد العنوان والخطوط المطلوبة.</li>
          <li>مع العينات نرسل الوصفات وطريقة التحضير وتكلفة الكوب التقريبية.</li>
          <li>إذا أردت، نطوّر لك قائمة مشروبات كاملة بدل تجربة نكهات متفرقة.</li>
        </ul>
        <p className={s.p}>
          تفضّل المراسلة المباشرة؟ راسلنا على واتساب{" "}
          <a className={s.ltr} href={SAUDI.whatsapp.href}>
            {SAUDI.phone.label}
          </a>{" "}
          أو على البريد{" "}
          <a className={s.ltr} href={`mailto:${SAUDI.email}`}>
            {SAUDI.email}
          </a>
          .
        </p>
      </section>
    </ArabicShell>
  );
}
