import Image from "next/image";
import { AboutHero } from "@/components/about/AboutHero";
import { AboutQuality } from "@/components/about/AboutQuality";
import { CareersSection } from "@/components/about/CareersSection";
import { AboutFaq } from "@/components/about/AboutFaq";
import { SiteLink } from "@/components/site/SiteLink";
import { CATALOG_PRODUCTS } from "@/data/catalog";
import styles from "./AboutPage.module.css";
import { ChevronRight } from "@/components/site/Icons";

const LAB_CHECKS = [
  { title: "Develop", body: "New recipes and custom formulas built around your menu, your equipment and your price per cup." },
  { title: "Test", body: "Every formula is tested for taste, texture, stability and shelf life before it reaches production." },
  { title: "Certify", body: "Raw materials from the world’s leading manufacturers. HACCP and Halal certified production." },
] as const;

const PACK_SLUGS = ["milkshake", "sugar-syrup", "chocolate", "cordial", "matcha", "raf-coffee", "chai-latte", "iced-tea", "frappe", "cream-latte", "jam", "vending"] as const;

function Lab() {
  return (
    <section id="laboratory" className={`${styles.section} ${styles.lab}`} aria-labelledby="about-lab-title" data-surface="dark">
      <div className={styles.inner}>
        <div className={styles.labIntro}>
          <h2 id="about-lab-title">The lab behind every cup</h2>
          <p>Every product The Base makes starts here, in our own laboratory in Dubai. Our technologists develop the recipe, test it and sign it off before a single batch is produced.</p>
        </div>
        <div className={styles.checks}>
          {LAB_CHECKS.map((item) => <div key={item.title}><h3>{item.title}</h3><p>{item.body}</p></div>)}
        </div>
        <div className={styles.actions}>
          <SiteLink className={styles.primaryButton} href="/rnd#rnd-form">Start a project with our lab</SiteLink>
          <SiteLink className={styles.textLink} href="/rnd">How R&amp;D works <ChevronRight className="ds-chevron" /></SiteLink>
        </div>
      </div>
    </section>
  );
}

function Manufacturing() {
  return (
    <section id="manufacturing" className={`${styles.section} ${styles.manufacturing}`} aria-labelledby="about-manufacturing-title">
      <div className={styles.inner}>
        <h2 id="about-manufacturing-title">Every pouch.<br />One standard.</h2>
        <p className={styles.manufacturingLead}>{CATALOG_PRODUCTS.length} categories, one factory, one quality bar. Every product leaves the line made, checked and packed the same way.</p>
        <div className={styles.packs} aria-label="The Base beverage base range">
          {PACK_SLUGS.map((slug) => <Image key={slug} src={`/images/pack-${slug}.webp`} alt={`The Base ${slug.replaceAll("-", " ")} pouch`} width={400} height={540} sizes="(max-width: 767px) 26vw, 13vw" />)}
        </div>
        <div className={styles.manufacturingDetails}>
          <div className={styles.brandImage}>
            <Image src="/images/tild6663-3864-4961-b139-316164363938__mask_group_1.jpg" alt="The Base branded shipping carton" width={906} height={993} sizes="(max-width: 767px) 90vw, 30vw" />
          </div>
          <div><h3>One recipe, every batch</h3><p>Each batch is made to the approved reference sample, so a drink tastes the same in Dubai, Riyadh or Almaty.</p></div>
          <div><h3>Branded to the last detail</h3><p>Pouch, carton and tape carry The Base identity, so every delivery is recognised the moment it arrives.</p></div>
        </div>
      </div>
    </section>
  );
}

export function AboutPage() {
  return (
    <main className={styles.page}>
      <AboutHero />
      <div id="quality-control"><AboutQuality /></div>
      <Lab />
      <Manufacturing />
      <CareersSection />
      <AboutFaq />
    </main>
  );
}
