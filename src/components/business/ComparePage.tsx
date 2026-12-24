import base from "@/components/about/AboutPage.module.css";
import shared from "@/components/private-label/PrivateLabelPage.module.css";
import { SiteLink } from "@/components/site/SiteLink";
import { CUP_COSTS } from "@/lib/cup-cost";
import styles from "./Business.module.css";

const ROWS = [
  { title: "What it gives the drink", base: "Flavour, sweetness and body in one dose", syrup: "Flavour and sweetness", scratch: "Everything, if the recipe is good" },
  { title: "What you measure", base: "One base and milk or water", syrup: "Syrup, and body from other ingredients", scratch: "Every ingredient" },
  { title: "Same taste on every shift", base: "Easy: one weight", syrup: "Depends on the pump and the hand", scratch: "Needs training and control" },
  { title: "Storage", base: "Dry, one pack for each flavour", syrup: "Bottles and pumps that need cleaning", scratch: "Several products, some in the fridge" },
  { title: "Freedom to change the taste", base: "Small: the sweetness is set", syrup: "Medium", scratch: "Full" },
  { title: "Best for", base: "Matcha, chai, hot chocolate, frappe, milkshake", syrup: "Flavoured latte, iced coffee, small accents", scratch: "One or two signature drinks" },
] as const;

const TEST = [
  { title: "Make ten drinks each way", text: "On a normal shift, with the people who will really make them." },
  { title: "Write down three things", text: "Ingredients used, seconds for one drink and every drink you had to remake." },
  { title: "Divide by ten", text: "Now you have the real cost of a cup in your café, with work and waste inside." },
];

/** market: a country with its own distributor. The UAE price list is not its price, so the table of costs is left out. */
export function ComparePage({ market = null }: { market?: string | null } = {}) {
  return (
    <main id="main" className={`${base.page} ${shared.page}`}>
      <section className={styles.top} aria-labelledby="cp-title">
        <h1 id="cp-title">Base, syrup or from scratch?</h1>
        <p>We make bases, so we will also tell you when you do not need one.</p>
      </section>

      <section className={`${shared.section} ${styles.main}`} aria-label="Comparison">
        <div className={shared.table}>
          <table className={styles.compare}>
            <thead><tr><th scope="col">Question</th><th scope="col">Base</th><th scope="col">Syrup</th><th scope="col">From scratch</th></tr></thead>
            <tbody>{ROWS.map((row) => <tr key={row.title}><th scope="row">{row.title}</th><td data-label="Base">{row.base}</td><td data-label="Syrup">{row.syrup}</td><td data-label="From scratch">{row.scratch}</td></tr>)}</tbody>
          </table>
        </div>
      </section>

      <section className={shared.section} aria-labelledby="cp-when">
        <div className={shared.head}><h2 id="cp-when">When a base is not the best choice</h2></div>
        <ul className={`${shared.ticks} ${styles.when}`}>
          <li>You sell flavoured lattes and need only a note of vanilla or caramel. Take a syrup.</li>
          <li>One drink made by hand is the reason people come to you. Keep making it.</li>
          <li>You want to change the sweetness for every guest. A base has its sugar inside, unless it is a base without added sugar.</li>
        </ul>
      </section>

      {!market && <section className={shared.section} aria-labelledby="cp-cost">
        <div className={shared.head}><h2 id="cp-cost">What the base for one cup costs</h2><p>From the shop price list, before milk, ice and the cup.</p></div>
        <div className={shared.table}>
          <table className={styles.pairs}><tbody>{CUP_COSTS.map((item) => <tr key={item.name}><th scope="row"><SiteLink href={item.href} className="ds-link">{item.name}</SiteLink></th><td>{item.cost}</td><td>{item.dose}</td></tr>)}</tbody></table>
        </div>
        <SiteLink href="/blog/frappe-cost-per-cup-base-vs-scratch" className={base.more}>Count a frappe line by line</SiteLink>
      </section>}

      <section className={`${base.band} ${shared.steps}`} data-wave aria-labelledby="cp-test">
        <h2 id="cp-test">Check it on your own bar</h2>
        <ol className={base.path}>{TEST.map((step) => <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>)}</ol>
      </section>

      <section className={`${shared.section} ${styles.last}`} aria-labelledby="cp-samples">
        <div className={shared.proof}>
          <h2 id="cp-samples">We send the bases for the test free</h2>
          <p>Tell us which drinks you want to compare.</p>
          <SiteLink href="/request-samples" className={`${base.act} ${base.dark}`}>Get free samples</SiteLink>
        </div>
      </section>
    </main>
  );
}
