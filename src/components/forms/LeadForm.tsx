import { ContactRequestFields } from "@/components/contact/ContactRequestFields";
import { MarketCountryField } from "@/components/forms/MarketCountryField";
import { SiteLink } from "@/components/site/SiteLink";
import styles from "@/components/contact/ContactPage.module.css";

type Props = {
  id?: string;
  title?: string | null;
  /**
   * "contact" is the contact page: the market is already chosen in the header,
   * so the country is sent rather than asked, and the reply promise on the
   * thank-you page is the one that page makes. "default" is the home page and
   * anywhere else, unchanged.
   */
  variant?: "default" | "contact";
};

// The one lead form of the site (contacts, home and any page that needs it).
// Leads go to /api/leads through LeadAttributionBridge, form name "Contact Us".
export function LeadForm({ id = "form860957415", title = "What can we make together?", variant = "default" }: Props) {
  const contact = variant === "contact";

  return (
    <form
      id={id}
      className={`t-form js-form-proccess ${styles.card}`}
      data-success-url={contact ? "/thank-you-form?for=contact" : "/thank-you-form"}
    >
      <input type="hidden" name="tildaspec-formname" value="Contact Us" />
      {title && <h2 className={styles.cardTitle}>{title}</h2>}
      <div className={`t-form__inputsbox ${styles.inputs}`}>
        <ContactRequestFields />
        {contact ? (
          <>
            <div className={styles.twoColumns}>
              <label className={styles.field}><span>Full name</span><input name="name" type="text" autoComplete="name" required /></label>
              <label className={styles.field}><span>Phone or WhatsApp</span><input name="Phone" type="tel" autoComplete="tel" placeholder="+971" required /></label>
            </div>
            <div className={styles.twoColumns}>
              <label className={styles.field}><span>Email</span><input name="email" type="email" autoComplete="email" required /></label>
              <label className={styles.field}><span>Company (optional)</span><input name="company" type="text" autoComplete="organization" /></label>
            </div>
            <MarketCountryField />
          </>
        ) : (
          <>
            <div className={styles.twoColumns}>
              <label className={styles.field}><span>Full name</span><input name="name" type="text" autoComplete="name" required /></label>
              <label className={styles.field}><span>Company</span><input name="company" type="text" autoComplete="organization" /></label>
            </div>
            <div className={styles.twoColumns}>
              <label className={styles.field}><span>Email</span><input name="email" type="email" autoComplete="email" required /></label>
              <label className={styles.field}><span>Phone / WhatsApp</span><input name="Phone" type="tel" autoComplete="tel" placeholder="+971" required /></label>
            </div>
            <label className={styles.field}><span>Country</span><input name="country" type="text" autoComplete="country-name" required /></label>
          </>
        )}
        <label className={styles.consent}>
          <input name="privacy-consent" type="checkbox" required />
          <span>I agree to the <SiteLink href="/privacy" className="ds-link">Privacy Policy</SiteLink>.</span>
        </label>
        <div className={`js-errorbox-all t-form__errorbox-wrapper ${styles.error}`} style={{ display: "none" }}>
          <span className="js-rule-error js-rule-error-all" />
        </div>
        <button type="submit" className={`${styles.submit} ds-btn-primary`}>
          {contact ? "Send message" : "Send enquiry"}
        </button>
      </div>
      <div className={`js-successbox t-form__successbox ${styles.success}`} style={{ display: "none" }}>
        Thank you. We have your message and reply within one business day.
      </div>
    </form>
  );
}
