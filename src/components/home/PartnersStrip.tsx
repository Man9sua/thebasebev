import { PARTNERS, partnerLogo } from "@/content/partners";
import styles from "./PartnersStrip.module.css";

// The strip needs enough logos to read as a row of clients, not as two or three favourites.
const MINIMUM = 6;
// One run of the track is at least this many tiles, so it is wider than any screen and the loop has no gap.
const RUN = 15;

/** "Trusted by": client logos on white tiles, moving right to left. Hidden until the logo files are in place. */
export function PartnersStrip() {
  if (PARTNERS.length < MINIMUM) return null;
  const run = Array.from({ length: Math.ceil(RUN / PARTNERS.length) }, () => PARTNERS).flat();

  return (
    <section className={styles.partners} aria-labelledby="partners-title">
      <h2 id="partners-title" className={styles.title}>Trusted by hotel groups, coffee chains and fuel retailers</h2>
      <p className={styles.sub}>UAE, Saudi Arabia, Kazakhstan, Kyrgyzstan and Russia</p>
      <div className={styles.viewport}>
        {/* The second run only closes the loop: screen readers and reduced motion get each client once. */}
        <ul className={styles.track}>
          {[...run, ...run].map((partner, index) => (
            <li key={index} className={styles.item} aria-hidden={index >= PARTNERS.length || undefined} data-repeat={index >= PARTNERS.length || undefined}>
              {/* eslint-disable-next-line @next/next/no-img-element -- logos ship pre-sized */}
              <img src={partnerLogo(partner.slug)} alt={partner.name} width={132} height={88} loading="lazy" decoding="async" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
