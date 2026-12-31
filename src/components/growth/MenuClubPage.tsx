import base from "@/components/about/AboutPage.module.css";
import shared from "@/components/private-label/PrivateLabelPage.module.css";
import { FaqAccordion } from "@/components/site/FaqAccordion";
import { SiteLink } from "@/components/site/SiteLink";
import { RequestForm } from "./RequestForm";

export const MENU_CLUB_PRICE = "AED 99 a month";

// Christensen, Competing Against Luck: a café does not hire matcha, it hires a drink that sells.
// So the subscription is the menu, and the bases are bought only for the drinks it keeps.
const MONTH = [
  { title: "4 new drinks", text: "Built for the month: Ramadan, summer heat, winter, the trend people ask about. Each one tested on our bar." },
  { title: "Recipe cards in grams", text: "12 and 16 oz, every ingredient in grams or ml, steps a new barista can follow. Ready to print." },
  { title: "Cost of one cup", text: "Counted at the UAE price list, with a suggested menu price." },
  { title: "Words that sell", text: "A short description for your menu board and a caption for Instagram for every drink." },
];

const FAQ = [
  { q: "Do I have to buy your bases?", a: "No. The recipes are built on our bases, so they work as written with them, and you order only the ones you keep on the menu." },
  { q: "Can I stop?", a: "Yes, any month. You keep the cards you already received." },
  { q: "When does it start?", a: "Join the list now. We send the payment link and the first edition to everyone on it on the same day." },
  { q: "Do my staff need training?", a: "The cards are written for a barista who sees the drink for the first time. For a team class, see the Academy." },
];

export function MenuClubPage() {
  return (
    <main id="main" className={`${base.page} ${shared.page}`}>
      <section className={`${shared.section} ${shared.first}`} aria-labelledby="mc-title">
        <div className={shared.head}>
          <h1 id="mc-title">A new drinks menu every month</h1>
          <p>4 tested drinks for your café each month, with recipe cards in grams, the cost of one cup and the words for your menu board. {MENU_CLUB_PRICE}, sent to your email on the 1st.</p>
          <a href="#mc-form" className={`${base.act} ${base.dark}`}>Join the list</a>
        </div>
      </section>

      <section className={shared.section} aria-labelledby="mc-month">
        <div className={shared.head}><h2 id="mc-month">What comes every month</h2></div>
        <div className={base.cards}>
          {MONTH.map((item) => <article key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>)}
        </div>
      </section>

      <section className={`${shared.section} ${shared.apply}`} id="mc-form" aria-labelledby="mc-form-title">
        <div className={shared.head}>
          <h2 id="mc-form-title">Join the list</h2>
          <p>Nothing to pay now. You get the payment link together with the first edition.</p>
          <SiteLink href="/menu-kits" className={base.more}>Need drinks today? See the recipe kits</SiteLink>
        </div>
        <RequestForm
          id="form-menu-club"
          request={`Menu of the month subscription, ${MENU_CLUB_PRICE}`}
          detailsLabel="Your café, city and the drinks you sell most"
          button="Join"
          done="Thank you. You are on the list for the first edition."
        />
      </section>

      <FaqAccordion id="mc-faq" items={FAQ} title="Questions" />
    </main>
  );
}
