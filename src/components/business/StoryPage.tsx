import base from "@/components/about/AboutPage.module.css";
import shared from "@/components/private-label/PrivateLabelPage.module.css";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import styles from "./Business.module.css";

// The story is told in chapters, not in years: what happened and why, in the order a visitor asks.
const CHAPTERS = [
  { title: "It started behind a bar", text: "Our founder was a barista. At a busy hour the same drink, made by three people, came out three different ways. The recipe lived in someone's memory, and it left with that person at the end of the shift." },
  { title: "The recipe moved into the pack", text: "The first bases put the flavour and the sweetness into one dose. A matcha latte became 20 g of base, 200 ml of milk and 30 seconds, whoever is on shift." },
  { title: "A factory of our own", text: `We did not want to resell someone else's product, so we built production in the UAE. Today it makes ${SITE_FACTS.annualProductionValue} of drink ingredients a year, and the recipes come from our own lab in Dubai.` },
  { title: "A bar where clients make the drinks", text: `The showroom in Al Quoz is a working bar. A café owner comes with the team, makes the drink with their own hands and leaves with the recipe. It is open ${SITE_FACTS.showroom.hoursSentence}.` },
  { title: "From powders to ingredients", text: "The range grew beyond powder bases: fruit purées, sauces, cold foam and tea in sachets. A bar can now build a whole drink from one supplier." },
] as const;

// Where a client can meet the team in person. Dates and places only: no slogans.
const EVENTS = [
  { name: "Gulfood", place: "Dubai", what: "We exhibit at the largest food trade show of the region and make drinks for visitors at the stand." },
  { name: "World of Coffee Dubai", place: "Dubai", what: "A stand with a working bar: baristas taste the bases with their own milk and coffee." },
  { name: "HORECA Riyadh", place: "Riyadh", what: "A joint stand with our distributor in Saudi Arabia." },
  { name: "Masterclasses", place: "Dubai and partner cities", what: "Our mixologists teach baristas cold foam, seasonal drinks and menu building, together with our distributors." },
] as const;

// Our own photos from the stands. Guests are not shown close up.
// Each photo leads on to the page where the reader can do the thing it shows.
const SHOTS = [
  ["gulfood-stand", "The Base stand at Gulfood in Dubai with visitors at the bar", "Our stand at Gulfood 2026, Dubai", "/distributors", "Become a distributor"],
  ["gulfood-bar", "Coffee machine and paper cups at The Base stand", "The bar at the stand: every visitor gets a drink", "/request-samples", "Get free samples"],
  ["gulfood-range", "The Base chocolate, chai latte and raf packs on lit shelves", "Part of the range on the stand wall", "/shop", "See the range"],
  ["gulfood-barista", "A barista pours steamed milk into a The Base paper cup", "Drinks are made in front of the guest", "/recipes", "Recipes with doses"],
  ["coffee-show-barista", "A barista pours a drink in front of shelves with The Base packs", "At World of Coffee Dubai", "/masterclasses", "Masterclasses for baristas"],
  ["gulfood-entrance", "Gulfood 2026 sign at the entrance to the exhibition in Dubai", "Gulfood 2026, Dubai", "/contacts", "Meet the team"],
] as const;

export function StoryPage() {
  const today = [
    [`${SITE_FACTS.flavours}+`, "flavours"],
    [String(SITE_FACTS.productLines), "product lines"],
    [String(SITE_FACTS.countries), "countries we supply"],
    [`${SITE_FACTS.pointsOfSale}+`, "points of sale"],
  ] as const;
  return (
    <main id="main" className={`${base.page} ${shared.page}`}>
      <section className={base.hero} aria-labelledby="st-title">
        <div className={base.intro}>
          <h1 id="st-title">From one bar to a factory in the UAE</h1>
          <p className={base.lead}>The Base began with a barista who wanted the same drink from every shift. This is how it became a drink ingredients factory that supplies {SITE_FACTS.countriesLabel}.</p>
          <div className={base.acts}>
            <SiteLink href="/showroom" className={`${base.act} ${base.dark}`} data-location="story_hero">Visit the showroom</SiteLink>
            <SiteLink href="/about-us" className={`${base.act} ${base.light}`} data-location="story_hero">Meet the team</SiteLink>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized photo */}
        <img src="/images/about/founder-team-1424.webp" srcSet="/images/about/founder-team-800.webp 800w, /images/about/founder-team-1424.webp 1424w" sizes="(max-width: 899px) 100vw, 56vw"
          width={1424} height={977} alt="Azamat Zhumagul, founder of The Base, with the team in the Dubai showroom" fetchPriority="high" decoding="async" />
      </section>

      <section className={shared.section} aria-labelledby="st-chapters">
        <div className={shared.head}><h2 id="st-chapters">How we got here</h2></div>
        <ol className={styles.chapters}>
          {CHAPTERS.map((chapter) => <li key={chapter.title}><h3>{chapter.title}</h3><p>{chapter.text}</p></li>)}
        </ol>
      </section>

      <section className={shared.section} aria-labelledby="st-today">
        <div className={shared.head}><h2 id="st-today">The Base today</h2></div>
        <dl className={styles.today}>
          {today.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <p className={styles.note}>{SITE_FACTS.certificates.join(", ")}. We have {SITE_FACTS.distributorCountriesLabel}.</p>
      </section>

      <section className={shared.section} aria-labelledby="st-life">
        <div className={shared.head}><h2 id="st-life">Where to meet us</h2><p>We would rather make you a drink than send a presentation.</p></div>
        <div className={styles.life}>
          <SiteLink href="/showroom" className={styles.photoLink}>
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized photo */}
            <img src="/images/about/showroom-1312.webp" srcSet="/images/about/showroom-750.webp 750w, /images/about/showroom-1312.webp 1312w" sizes="(max-width: 899px) 100vw, 46vw" width={1312} height={984} alt="The Base showroom in Dubai with a working bar" loading="lazy" decoding="async" />
            <figcaption>The showroom bar in Al Quoz, Dubai<span className={styles.photoMore}>Book a tasting</span></figcaption>
          </figure>
          </SiteLink>
          <SiteLink href="/factory" className={styles.photoLink}>
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized photo */}
            <img src="/images/about/warehouse-1400.webp" srcSet="/images/about/warehouse-960.webp 960w, /images/about/warehouse-1400.webp 1400w" sizes="(max-width: 899px) 100vw, 46vw" width={1400} height={1050} alt="The Base cartons ready to ship from our UAE warehouse" loading="lazy" decoding="async" />
            <figcaption>Cartons ready to ship from our UAE warehouse<span className={styles.photoMore}>Our factory</span></figcaption>
          </figure>
          </SiteLink>
        </div>
        <div className={styles.shots}>
          {SHOTS.map(([file, alt, caption, href, more]) => (
            <SiteLink key={file} href={href} className={styles.photoLink}>
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized photo */}
              <img src={`/images/story/${file}-1200.webp`} srcSet={`/images/story/${file}-640.webp 640w, /images/story/${file}-1200.webp 1200w`} sizes="(max-width: 899px) 50vw, 30vw" width={1200} height={900} alt={alt} loading="lazy" decoding="async" />
              <figcaption>{caption}<span className={styles.photoMore}>{more}</span></figcaption>
            </figure>
            </SiteLink>
          ))}
        </div>
        <div className={shared.table}>
          <table>
            <thead><tr><th scope="col">Where</th><th scope="col">City</th><th scope="col">What we do there</th></tr></thead>
            <tbody>{EVENTS.map((event) => <tr key={event.name}><th scope="row">{event.name}</th><td>{event.place}</td><td>{event.what}</td></tr>)}</tbody>
          </table>
        </div>
      </section>

      <section className={`${shared.section} ${styles.last}`} aria-labelledby="st-next">
        <div className={shared.proof}>
          <h2 id="st-next">Come and make one yourself</h2>
          <p>{SITE_FACTS.showroom.address}. {SITE_FACTS.showroom.hoursSentence}.</p>
          <SiteLink href="/showroom" className={`${base.act} ${base.dark}`}>Book a tasting</SiteLink>
          <SiteLink href="/factory" className={base.more}>See the factory</SiteLink>
          <SiteLink href="/masterclasses" className={base.more}>Masterclasses</SiteLink>
          <SiteLink href="/request-samples" className={base.more}>Get free samples</SiteLink>
        </div>
      </section>
    </main>
  );
}
