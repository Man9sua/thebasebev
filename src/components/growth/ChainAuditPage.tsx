import base from "@/components/about/AboutPage.module.css";
import shared from "@/components/private-label/PrivateLabelPage.module.css";
import { FaqAccordion } from "@/components/site/FaqAccordion";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import { RequestForm } from "./RequestForm";

// Kim and Mauborgne, Blue Ocean Strategy: a chain compares suppliers on taste, where everyone
// is close. We move the comparison to the monthly cost of each drink, in writing.
const GETS = [
  { title: "Cost of each drink now", text: "What one cup costs you today: syrup, sauce or powder, milk, and the waste between a full and a short dose." },
  { title: "The same drink on our base", text: "The dose in grams, the cost of one cup at our price for your volume, and the difference a month across your outlets." },
  { title: "Where money leaks", text: "Drinks with more than one product in the cup, doses that differ between baristas, and stock that expires before it is used." },
  { title: "What to change first", text: "One or two drinks to switch, a test in two outlets for four weeks, and what to measure before and after." },
];

const STEPS = [
  { title: "Send your recipes", text: "Paste the drinks with their doses and the price you pay for each product. Photos of recipe cards work too." },
  { title: "We count", text: "A technologist checks every drink against our bases and our price for your volume." },
  { title: "You get the report", text: "A written report within 2 working days. Free, and you owe us nothing after it." },
];

const FAQ = [
  { q: "Is the audit really free?", a: "Yes. You get the report whether you buy from us or not." },
  { q: "Who sees our recipes?", a: "Only the technologists who count them. We do not share them with other clients and do not publish them." },
  { q: "What if your base costs more?", a: "The report says so. Then we show what you gain in time, waste and consistency, and you decide." },
  { q: "How many outlets do we need?", a: "The audit is built for chains of 3 outlets and more. A single café gets the same answer faster from the cost calculator." },
];

export function ChainAuditPage() {
  return (
    <main id="main" className={`${base.page} ${shared.page}`}>
      <section className={`${shared.section} ${shared.first}`} aria-labelledby="au-title">
        <div className={shared.head}>
          <h1 id="au-title">Free drink cost audit for café chains</h1>
          <p>Send us your current recipes. In 2 working days you get a written report: what each drink costs you now, what it would cost on our base, and where the money goes.</p>
          <a href="#au-form" className={`${base.act} ${base.dark}`}>Send your recipes</a>
        </div>
      </section>

      <section className={shared.section} aria-labelledby="au-gets">
        <div className={shared.head}><h2 id="au-gets">What the report shows</h2></div>
        <div className={base.cards}>
          {GETS.map((item) => <article key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>)}
        </div>
      </section>

      <section className={`${base.band} ${shared.steps}`} data-wave aria-labelledby="au-how">
        <h2 id="au-how">How it works</h2>
        <ol className={base.path}>{STEPS.map((step) => <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>)}</ol>
      </section>

      <section className={`${shared.section} ${shared.apply}`} id="au-form" aria-labelledby="au-form-title">
        <div className={shared.head}>
          <h2 id="au-form-title">Send your recipes</h2>
          <p>{SITE_FACTS.certificatesLine}. Prefer files? Send them to {SITE_FACTS.email}.</p>
          <SiteLink href="/chain-calculator" className={base.more}>Count the volume for your outlets first</SiteLink>
        </div>
        <RequestForm
          id="form-chain-audit"
          request="Free drink cost audit for a chain"
          detailsLabel="Number of outlets, the drinks with doses and what you pay for each product"
          button="Get the audit"
          done="Thank you. A technologist will send the report within 2 working days."
        />
      </section>

      <FaqAccordion id="au-faq" items={FAQ} title="Questions" />
    </main>
  );
}
