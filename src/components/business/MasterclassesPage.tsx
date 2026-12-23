import base from "@/components/about/AboutPage.module.css";
import shared from "@/components/private-label/PrivateLabelPage.module.css";
import { FaqAccordion } from "@/components/site/FaqAccordion";
import { PageAnchor } from "@/components/site/PageAnchor";
import { SiteLink } from "@/components/site/SiteLink";
import { publicPath } from "@/lib/site-paths";

const ROUTE = "/masterclasses";

const TOPICS = [
  { title: "Cold Foam", text: "Which foam goes with which drink, the equipment you need and how long it holds in the cup.", learn: ["The right ratio of base and milk", "Foam on coffee, matcha and iced tea", "How to put it on the menu"] },
  { title: "Seasonal drinks", text: "How to add three or four drinks for a season without new equipment.", learn: ["Choosing flavours for the season", "Several drinks from one base", "Counting the cost of a cup"] },
  { title: "Barista basics", text: "Espresso, milk and the order of actions when there is a queue.", learn: ["Setting the grind and the dose", "Milk texture, hot and cold", "The same drink from every barista"] },
];

const HOW = [
  { title: "Choose a topic", text: "Leave your name and the topic. We write to you when the date is set." },
  { title: "Come", text: "One of us explains, another makes the drinks. You taste every one of them." },
  { title: "Take it to your bar", text: "You leave with recipes and doses. Samples of the bases are free." },
];

const FAQ = [
  { q: "How much does it cost?", a: "Open masterclasses are free for baristas and café owners." },
  { q: "Where do they take place?", a: "In Dubai, at our showroom in Al Quoz or at our partner\u2019s venue. We send the address with the date." },
  { q: "Can you train only our team?", a: "Yes, for groups from 20 people. Choose \u201cTraining for my team\u201d in the form and tell us how many people you have." },
  { q: "I live in another country. Can I join?", a: "Leave your country in the form. Our distributors also run masterclasses, and we will tell you when there is one near you." },
];

export function MasterclassesPage() {
  return (
    <main id="main" className={`${base.page} ${shared.page}`}>
      <section className={base.hero} aria-labelledby="mc-title">
        <div className={base.intro}>
          <h1 id="mc-title">Free masterclasses for baristas in Dubai</h1>
          <p className={base.lead}>Cold Foam, seasonal drinks and work behind the bar. You watch, taste and take the recipes with you.</p>
          <div className={base.acts}><PageAnchor route={ROUTE} target="join" className={`${base.act} ${base.dark}`}>Choose a topic</PageAnchor></div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized photo */}
        <img src="/images/about/founder-team-1424.webp" srcSet="/images/about/founder-team-800.webp 800w, /images/about/founder-team-1424.webp 1424w" sizes="(max-width: 899px) 100vw, 56vw"
          width={1424} height={977} alt="The Base team at the bar of the Dubai showroom" fetchPriority="high" decoding="async" />
      </section>

      <section className={`${base.made} ${shared.first}`} aria-labelledby="mc-topics">
        <h2 id="mc-topics">Three topics</h2>
        <div className={base.cards}>
          {TOPICS.map((topic) => <article key={topic.title}><h3>{topic.title}</h3><p>{topic.text}</p><ul className={shared.ticks}>{topic.learn.map((item) => <li key={item}>{item}</li>)}</ul></article>)}
        </div>
      </section>

      <section className={`${base.band} ${shared.steps}`} data-wave aria-labelledby="mc-how">
        <h2 id="mc-how">How it works</h2>
        <ol className={base.path}>{HOW.map((step) => <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>)}</ol>
      </section>

      <section className={`${shared.section} ${shared.apply}`} id="join" aria-labelledby="mc-join">
        <div className={shared.head}>
          <h2 id="mc-join">Tell us what you want to learn</h2>
          <p>We will write to you with the next date.</p>
          <SiteLink href="/recipes" className={base.more}>See our recipes now</SiteLink>
        </div>
        <form id="form-masterclass" className="t-form js-form-proccess" data-success-url={publicPath("/thank-you-form")}>
          <input type="hidden" name="tildaspec-formname" value="Contact Us" />
          <div className={`t-form__inputsbox ${shared.fields}`}>
            <label><span>Full name</span><input name="name" type="text" autoComplete="name" required /></label>
            <label><span>Phone / WhatsApp</span><input name="Phone" type="tel" autoComplete="tel" required /></label>
            <label><span>Email</span><input name="email" type="email" autoComplete="email" required /></label>
            <label><span>Café or company</span><input name="company" type="text" autoComplete="organization" /></label>
            <label className={shared.full}><span>Topic</span><select name="product">{[...TOPICS.map((topic) => topic.title), "Training for my team"].map((item) => <option key={item} value={`Masterclass: ${item}`}>{item}</option>)}</select></label>
            <label className={shared.full}><span>City, number of people, questions</span><textarea name="text" rows={3} /></label>
            <label className={`${shared.consent} ${shared.full}`}><input name="privacy-consent" type="checkbox" value="yes" required /><span>I agree to the <SiteLink href="/privacy" className="ds-link">Privacy Policy</SiteLink>.</span></label>
            <div className={`js-errorbox-all t-form__errorbox-wrapper ${shared.error} ${shared.full}`} style={{ display: "none" }} role="alert"><span className="js-rule-error js-rule-error-all" /></div>
            <button type="submit" className={`${base.act} ${base.dark} ${shared.full}`}>Send</button>
          </div>
          <div className="js-successbox t-form__successbox" style={{ display: "none" }} role="status">Thank you. We will write to you with the next date.</div>
        </form>
      </section>

      <FaqAccordion id="mc-faq" items={FAQ} title="Questions" />
    </main>
  );
}
