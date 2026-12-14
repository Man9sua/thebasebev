import { ContactRequestFields } from "@/components/contact/ContactRequestFields";
import { SiteLink } from "@/components/site/SiteLink";
import styles from "@/components/contact/ContactPage.module.css";

// The one lead form of the site (contacts, home and any page that needs it).
// Leads go to /api/leads through LeadAttributionBridge, form name "Contact Us".
export function LeadForm({ id = "form860957415", title = "What can we make together?" }: { id?: string; title?: string | null }) {
  return (
    <form id={id} className={`t-form js-form-proccess ${styles.card}`} data-success-url="/thank-you-form">
      <input type="hidden" name="tildaspec-formname" value="Contact Us" />
      {title && <h2 className={styles.cardTitle}>{title}</h2>}
      <div className={`t-form__inputsbox ${styles.inputs}`}>
        <ContactRequestFields />
        <div className={styles.twoColumns}>
          <label className={styles.field}><span>Full name</span><input name="name" type="text" autoComplete="name" required /></label>
          <label className={styles.field}><span>Company</span><input name="company" type="text" autoComplete="organization" /></label>
        </div>
        <div className={styles.twoColumns}>
          <label className={styles.field}><span>Email</span><input name="email" type="email" autoComplete="email" required /></label>
          <label className={styles.field}><span>Phone / WhatsApp</span><input name="Phone" type="tel" autoComplete="tel" placeholder="+971" required /></label>
        </div>
        <label className={styles.field}><span>Country</span><input name="country" type="text" autoComplete="country-name" required /></label>
        <label className={styles.consent}>
          <input name="privacy-consent" type="checkbox" required />
          <span>I agree to the <SiteLink href="/privacy" className="ds-link">Privacy Policy</SiteLink>.</span>
        </label>
        <div className={`js-errorbox-all t-form__errorbox-wrapper ${styles.error}`} style={{ display: "none" }}>
          <span className="js-rule-error js-rule-error-all" />
        </div>
        <button type="submit" className={`${styles.submit} ds-btn-primary`}>Send enquiry</button>
      </div>
      <div className={`js-successbox t-form__successbox ${styles.success}`} style={{ display: "none" }}>
        Thank you. Your enquiry has been sent to The Base team.
      </div>
    </form>
  );
}
