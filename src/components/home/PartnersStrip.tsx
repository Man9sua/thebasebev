import { PARTNERS, partnerLogo } from "@/content/partners";
import { SITE_FACTS } from "@/content/site-facts";
import { PartnersTrack } from "./PartnersTrack";
import styles from "./PartnersStrip.module.css";

// The strip needs enough logos to read as a row of clients, not as two or three favourites.
const MINIMUM = 6;
// One run of the track is at least this many tiles, so it is wider than a 1920 px screen and the loop has no gap.
const RUN = 10;
// Tile 220 px plus 12 px of padding on each side. With 35 px a second a logo crosses a 1440 px screen in about 40 s
// and each one stays in view for four to five seconds at the edges of a phone-sized window.
const PITCH = 244;
const SPEED = 35;

/** Client logos in their own colours on white tiles, moving slowly right to left. Hidden until the logo files are in place. */
export function PartnersStrip() {
  if (PARTNERS.length < MINIMUM) return null;
  const run = Array.from({ length: Math.ceil(RUN / PARTNERS.length) }, () => PARTNERS).flat();
  const seconds = Math.round((run.length * PITCH) / SPEED);

  return (
    <section className={styles.partners} aria-labelledby="partners-title">
      <h2 id="partners-title" className={styles.title}>Cafés and chains in {SITE_FACTS.countries} countries work with us</h2>
      <p className={styles.sub}>{SITE_FACTS.pointsOfSaleLabel}, from the UAE and Saudi Arabia to Kazakhstan and Kyrgyzstan</p>
      <PartnersTrack seconds={seconds}>
        {/* The copies after the first list of clients only close the loop: hidden from screen readers, with empty alt. */}
        {[...run, ...run].map((partner, index) => {
          const copy = index >= PARTNERS.length;
          return (
            <li key={index} className={styles.item} aria-hidden={copy || undefined} data-repeat={copy || undefined}>
              <span className={styles.tile}>
                {/* eslint-disable-next-line @next/next/no-img-element -- logos ship pre-sized */}
                <img src={partnerLogo(partner.slug)} alt={copy ? "" : partner.name} width={partner.width} height={partner.height} loading="lazy" decoding="async" />
              </span>
            </li>
          );
        })}
      </PartnersTrack>
    </section>
  );
}
