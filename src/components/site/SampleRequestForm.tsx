import { SiteLink } from "@/components/site/SiteLink";
import { SampleRequestFields } from "@/components/site/SampleRequestFields";
import { SAMPLE_LINES } from "@/lib/sample-request";
import { COMPANY } from "@/lib/site-config";
import styles from "./SampleRequestForm.module.css";

/**
 * The free sample request.
 *
 * Plain markup on purpose: LeadAttributionBridge, mounted in the root layout,
 * picks up any form with `js-form-proccess`, reads the hidden form name and
 * posts it to /api/leads with the attribution already attached. Field names
 * are the ones that pipeline expects, so the lead lands in Odoo as a sample
 * request, tagged with the market of the page it was sent from.
 */
export function SampleRequestForm() {
  return (
    <form
      id="form1855223381"
      className={`t-form js-form-proccess ${styles.form}`}
      data-success-url="/thank-you-form"
    >
      <input type="hidden" name="tildaspec-formname" value="Free Sample" />
      <input type="hidden" name="product" value="samples" />

      <h2 className={styles.title}>Which lines do you want to taste?</h2>

      <div className={`t-form__inputsbox ${styles.inputs}`}>
        <SampleRequestFields lines={SAMPLE_LINES} />

        <div className={styles.twoColumns}>
          <label className={styles.field}>
            <span>Full name</span>
            <input name="name" type="text" autoComplete="name" required />
          </label>
          <label className={styles.field}>
            <span>Phone / WhatsApp</span>
            <input name="Phone" type="tel" autoComplete="tel" placeholder="+971" required />
          </label>
        </div>

        <label className={styles.field}>
          <span>Email</span>
          <input name="email" type="email" autoComplete="email" required />
        </label>

        <label className={styles.consent}>
          <input name="privacy-consent" type="checkbox" required />
          <span>I agree to the <SiteLink href="/privacy" className="ds-link">Privacy Policy</SiteLink>.</span>
        </label>

        <div
          className={`js-errorbox-all t-form__errorbox-wrapper ${styles.error}`}
          style={{ display: "none" }}
        >
          <span className="js-rule-error js-rule-error-all" />
        </div>

        <div className={styles.actions}>
          <button type="submit" className={`${styles.submit} ds-btn-primary`}>Request samples</button>
          <a href={COMPANY.whatsappHref} className={styles.whatsapp} data-track="whatsapp" data-not-a-button>
            Or ask on WhatsApp
          </a>
        </div>

        <p className={styles.next}>
          A product specialist replies within one business day on WhatsApp, and confirms what is in the
          box and when it ships.
        </p>
      </div>

      <div className={`js-successbox t-form__successbox ${styles.success}`} style={{ display: "none" }}>
        Thank you. We have your request and reply within one business day on WhatsApp or email.
      </div>
    </form>
  );
}
