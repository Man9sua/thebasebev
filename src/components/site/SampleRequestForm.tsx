import { SiteLink } from "@/components/site/SiteLink";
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
        <div className={styles.twoColumns}>
          <label className={styles.field}>
            <span>Full name</span>
            <input name="name" type="text" autoComplete="name" required />
          </label>
          <label className={styles.field}>
            <span>Company</span>
            <input name="company" type="text" autoComplete="organization" />
          </label>
        </div>

        <div className={styles.twoColumns}>
          <label className={styles.field}>
            <span>Email</span>
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label className={styles.field}>
            <span>Phone / WhatsApp</span>
            <input name="Phone" type="tel" autoComplete="tel" placeholder="+971" required />
          </label>
        </div>

        <label className={styles.field}>
          <span>Country</span>
          <input name="country" type="text" autoComplete="country-name" required />
        </label>

        <label className={styles.field}>
          <span>What to send</span>
          <textarea
            name="text"
            rows={4}
            placeholder="City, the lines or flavours you are interested in, the type of venue and how many outlets you run."
          />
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

        <button type="submit" className={`${styles.submit} ds-btn-primary`}>Request samples</button>
      </div>

      <div className={`js-successbox t-form__successbox ${styles.success}`} style={{ display: "none" }}>
        Thank you. Your request has been sent to The Base team.
      </div>
    </form>
  );
}
