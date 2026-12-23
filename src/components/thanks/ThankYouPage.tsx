import { SiteLink } from "@/components/site/SiteLink";
import { ThankYouLead } from "@/components/thanks/ThankYouLead";
import { ZOOM_BOOKING_URL } from "@/components/site/ZoomCallBlock";
import { TastingRecipe } from "./TastingRecipe";
import styles from "./ThankYouPage.module.css";

export function ThankYouPage() {
  return (
    <main id="main" className={styles.page}>
      <div className={styles.inner}>
        <section className={styles.head} aria-labelledby="thanks-title">
          <span className={styles.label}>Request received</span>

          <h1 id="thanks-title" className={styles.title}>
            Thank you
          </h1>

          <ThankYouLead className={styles.lead} />

          <div className={styles.actions}>
            <a
              className={`${styles.action} ${styles.actionInk}`}
              href={ZOOM_BOOKING_URL}
              target="_blank"
              rel="noreferrer noopener"
            >
              Book a Zoom call
            </a>
            <SiteLink href="/shop" className={`${styles.action} ${styles.actionOutline}`}>
              Browse the catalogue
            </SiteLink>
          </div>
        </section>

        <TastingRecipe />

        <div className={styles.foot}>
          <span className={styles.footLabel}>Need it sooner?</span>
          <a className={styles.footLink} href="mailto:sales@thebasebev.com">
            sales@thebasebev.com
          </a>
          <a className={styles.footLink} href="tel:+971529660133">
            +971 52 966 0133
          </a>
          <SiteLink href="/" className={`${styles.footLink} ${styles.home}`}>
            Back to home
          </SiteLink>
        </div>
      </div>
    </main>
  );
}
