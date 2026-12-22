import { SiteLink } from "@/components/site/SiteLink";
import styles from "./ArabicShell.module.css";
import formStyles from "./ArabicSampleForm.module.css";

/**
 * The Arabic sample request.
 *
 * Plain markup on purpose: LeadAttributionBridge, mounted in the root layout,
 * picks up any form with `js-form-proccess`, reads the hidden form name and
 * posts it to /api/leads with the attribution already attached. Field names
 * are the ones that pipeline expects, so translating the labels changes what
 * the visitor reads and nothing about where the lead lands. The page lives
 * under /sa, so the lead arrives tagged with the Saudi market.
 */
export function ArabicSampleForm() {
  return (
    <form
      id="form1855223381"
      className={`t-form js-form-proccess ${formStyles.form}`}
      data-success-url="/thank-you-form"
    >
      <input type="hidden" name="tildaspec-formname" value="Free Sample" />
      <input type="hidden" name="product" value="samples" />
      {/* The pipeline reads "country" for the dial code and the CRM record, so
          it carries the country; the city is asked for in the message, where a
          free-text answer belongs. */}
      <input type="hidden" name="country" value="Saudi Arabia" />

      <div className={`t-form__inputsbox ${formStyles.inputs}`}>
        <div className={formStyles.twoColumns}>
          <label className={formStyles.field}>
            <span>الاسم الكامل</span>
            <input name="name" type="text" autoComplete="name" required />
          </label>
          <label className={formStyles.field}>
            <span>اسم المنشأة</span>
            <input name="company" type="text" autoComplete="organization" />
          </label>
        </div>

        <div className={formStyles.twoColumns}>
          <label className={formStyles.field}>
            <span>البريد الإلكتروني</span>
            <input name="email" type="email" autoComplete="email" dir="ltr" required />
          </label>
          <label className={formStyles.field}>
            <span>الهاتف أو الواتساب</span>
            <input name="Phone" type="tel" autoComplete="tel" dir="ltr" placeholder="+966" required />
          </label>
        </div>

        <label className={formStyles.field}>
          <span>ما الذي تريد تجربته</span>
          <textarea
            name="text"
            rows={4}
            placeholder="المدينة، والخطوط أو النكهات التي تهمّك، ونوع المنشأة وعدد الفروع."
          />
        </label>

        <label className={formStyles.consent}>
          <input name="privacy-consent" type="checkbox" required />
          <span>
            أوافق على{" "}
            <SiteLink href="/privacy" className="ds-link">
              سياسة الخصوصية
            </SiteLink>
            .
          </span>
        </label>

        <div
          className={`js-errorbox-all t-form__errorbox-wrapper ${formStyles.error}`}
          style={{ display: "none" }}
        >
          <span className="js-rule-error js-rule-error-all" />
        </div>

        <button type="submit" className={`${styles.primary} ${formStyles.submit}`}>
          أرسل الطلب
        </button>
      </div>

      <div className={`js-successbox t-form__successbox ${formStyles.success}`} style={{ display: "none" }}>
        شكراً لك. وصل طلبك، وسيتواصل معك فريق الرياض.
      </div>
    </form>
  );
}
