import type { Metadata } from "next";
import Link from "next/link";

import { ArabicShell, SAUDI, SAUDI_AR, arabicStyles as s } from "@/components/arabic/ArabicShell";
import { SITE_FACTS } from "@/content/site-facts";
import { arabicMetadata } from "@/lib/arabic-metadata";
import { arabicPath } from "@/lib/arabic-pages";

export const metadata: Metadata = arabicMetadata("contacts");

export default function ArabicContacts() {
  return (
    <ArabicShell slug="contacts">
      <section className={s.hero}>
        <h1 className={s.h1}>تواصل معنا في السعودية</h1>
        <p className={s.lede}>
          الطلبات والعينات والتوزيع في المملكة تمر عبر {SAUDI_AR.company} في الرياض، الموزّع المعتمد
          لمنتجات ذا بيس.
        </p>
      </section>

      <section>
        <h2 className={s.h2}>بيانات التواصل</h2>
        <dl className={s.contactList}>
          <div>
            <dt>الهاتف والواتساب</dt>
            <dd>
              <a className={s.ltr} href={`tel:${SAUDI.phone.e164}`}>
                {SAUDI.phone.label}
              </a>
            </dd>
          </div>
          <div>
            <dt>البريد الإلكتروني</dt>
            <dd>
              <a className={s.ltr} href={`mailto:${SAUDI.email}`}>
                {SAUDI.email}
              </a>
            </dd>
          </div>
          <div>
            <dt>العنوان</dt>
            <dd>{SAUDI_AR.address}</dd>
          </div>
          <div>
            <dt>السجلات</dt>
            <dd>{SAUDI_AR.registration}</dd>
          </div>
        </dl>
      </section>

      <section>
        <h2 className={s.h2}>المصنع</h2>
        <p className={s.p}>
          الإنتاج في مصنع <span className={s.ltr}>{SITE_FACTS.legalName}</span> في دبي، الإمارات
          العربية المتحدة، تحت شهادات{" "}
          <span className={s.ltr}>{SITE_FACTS.certificates.join(", ")}</span>. زيارة صالة العرض في
          دبي ممكنة بموعد مسبق، من الاثنين إلى السبت.
        </p>
      </section>

      <section>
        <h2 className={s.h2}>أسرع طريقة للبدء</h2>
        <p className={s.p}>
          إذا كنت تريد تجربة المنتجات قبل أي قرار، اطلب العينات: نحتاج اسمك ورقمك ونوع المنشأة فقط.
        </p>
        <div className={s.actions}>
          <Link className={s.primary} href={arabicPath("samples")}>
            اطلب عينات مجانية
          </Link>
          <a className={s.secondary} href={SAUDI.whatsapp.href}>
            واتساب
          </a>
        </div>
      </section>
    </ArabicShell>
  );
}
