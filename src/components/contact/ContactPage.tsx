import { ContactIntro } from "@/components/contact/ContactIntro";
import { ContactPlaces } from "@/components/contact/ContactPlaces";
import { ContactReasons } from "@/components/contact/ContactReasons";
import { LeadForm } from "@/components/forms/LeadForm";
import styles from "./ContactPage.module.css";

/**
 * Five blocks in the order someone uses them: how to reach us, what they are
 * here for, the form, where to come, where to write.
 *
 * Everything that varies by market lives in the three client blocks, so this
 * file stays the running order of the page.
 */
export function ContactPage() {
  return (
    <main id="main" className={styles.page}>
      <ContactIntro />
      <ContactReasons />

      <section id="contact-form" className={styles.formBlock} aria-labelledby="contact-form-title">
        <h2 id="contact-form-title">Send us a message</h2>
        <LeadForm id="form860957415" title={null} variant="contact" />
      </section>

      <ContactPlaces />
    </main>
  );
}
