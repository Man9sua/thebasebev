import { HeroWithFlavours as ProductShopHero } from "../HeroWithFlavours";
import type { CSSProperties } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import skuPaths from "@/data/sku-paths.json";
import { formatShopMoney, getShopUnitAmount, withVat } from "@/lib/shop-payment";
import { Faq, cx, productPageStyles as styles } from "../blocks";
import type { ProductPageProps } from "../types";
import { ContactFields } from "@/components/forms/ContactFields";
import { publicPath } from "@/lib/site-paths";
import local from "./AtHome.module.css";

const IMG = "/images/at-home";
const SKU = skuPaths as Record<string, string>;

// One campaign photo per flavour of the 150 g pouch. The first one opens the grid at double size.
const FLAVOURS: Array<[slug: string, name: string, scene: string]> = [
  ["matcha-blue", "Matcha Blue", "Blue Matcha pouch next to an iced blue latte and blueberries"],
  ["chocolate-strawberry", "Chocolate Strawberry", "Chocolate Strawberry pouch with strawberries and a chocolate drink"],
  ["chocolate-mocha", "Chocolate Mocha", "Chocolate Mocha pouch with an iced mocha and coffee beans"],
  ["chocolate-orange", "Chocolate Orange", "Chocolate Orange pouch with orange slices on brown silk"],
  ["matcha-strawberry", "Matcha Strawberry", "Matcha Strawberry pouch with a green latte and a bamboo whisk"],
  ["matcha-pink", "Matcha Pink", "Matcha Pink pouch with a pink latte and dragon fruit"],
  ["matcha-mango-coconut", "Matcha Mango Coconut", "Matcha Mango Coconut pouch with mango and coconut"],
  ["matcha-raspberry", "Matcha Raspberry", "Matcha Raspberry pouch with raspberries and a matcha drink"],
  ["iced-tea-lemon", "Iced Tea Lemon", "Iced Tea Lemon pouch with lemons and a glass of iced tea"],
  ["iced-tea-peach", "Iced Tea Peach", "Iced Tea Peach pouch with peach slices and an iced tea"],
  ["chai-latte-karak", "Chai Latte Karak", "Karak pouch with a glass of karak tea and cinnamon"],
  ["milkshake-cookies-cream", "Milkshake Cookies & Cream", "Cookies and Cream milkshake pouch with a milkshake and cookies"],
  ["cordial-dates-cola", "Cordial Dates Cola", "Dates Cola pouch with a glass of cola and dates"],
];

// The back of every pouch. Matcha Blue as the example: numbers read from its label.
const BACK = [
  { title: "Recipe", text: "15 g of base and 150 ml of hot milk. Stir. A 160 ml cup." },
  { title: "Ten drinks", text: "10 servings in a 150 g pouch." },
  { title: "Three languages", text: "Ingredients, allergens and recipe in English, Arabic and Russian." },
  { title: "Made in the UAE", text: "Our factory in Ajman. Barcode for the till, QR code with the video recipe." },
];

// Retail boxes of sticks, one drink per stick.
// The third field is the box's flavour in the shop: priced boxes go to their own page and cart.
const BOXES: Array<[slug: string, name: string, flavor: string]> = [
  ["matcha-classic", "Classic Matcha", "Matcha Classic Sticks"],
  ["matcha-blue", "Blue Matcha", "Matcha Blue Sticks"],
  ["matcha-pink", "Pink Matcha", "Matcha Pink Sticks"],
  ["matcha-strawberry", "Strawberry Matcha", "Matcha Strawberry Sticks"],
  ["matcha-mango-coconut", "Mango Coconut Matcha", "Matcha Mango Coconut Sticks"],
  ["chocolate-mocha", "Mocha Choco", "Chocolate Mocha Sticks"],
  ["chocolate-orange", "Orange Choco", "Chocolate Orange Sticks"],
  ["chocolate-strawberry", "Strawberry Choco", "Chocolate Strawberry Sticks"],
  ["karak", "Chai Karak", "Chai Karak Sticks"],
  ["karak-stevia", "Chai Latte Karak with stevia", "Chai Karak with Stevia Sticks"],
  ["iced-tea-lemon", "Lemon Iced Tea", "Iced Tea Lemon Sticks"],
  ["iced-tea-peach", "Peach Iced Tea", "Iced Tea Peach Sticks"],
];

const STICK_SCENES: Array<[slug: string, alt: string]> = [
  ["stick-peach", "Peach Iced Tea stick poured into a tall glass"],
  ["stick-strawberry-matcha", "Strawberry Matcha sticks in the air with strawberries"],
  ["stick-karak", "Chai Karak sticks next to a glass of karak"],
];

const STORE_MARGIN = "40%";

const faq = [
  {
    q: "How do I make it at home?",
    a: "The recipe is on the back of each pouch. For Matcha Blue: 15 g of base and 150 ml of hot milk, stir. The QR code opens a video.",
  },
  { q: "How many drinks are in a pouch?", a: "A 150 g pouch of Matcha Blue gives 10 drinks of 160 ml. The number for each flavour is in the nutrition table on its back." },
  { q: "Can my café or shop sell these?", a: `Yes. The store keeps ${STORE_MARGIN} of the recommended shelf price, and the pouches come 50 to a carton with a barcode. Send the form on this page for the wholesale price list.` },
  { q: "Where can I buy online?", a: "In the The Base online shop." },
];

// For a store buyer: the shelf price and what the store keeps. Owner's retail plan (value chain), 31 Dec 2026.
const SHELF = [
  { line: "Matcha, 5 flavours", price: "AED 29.95" },
  { line: "Milkshake Cookies & Cream", price: "AED 14.95" },
  { line: "Iced Tea, Karak, Dates Cola", price: "AED 12.00" },
] as const;
const RETAIL_FACTS = [
  { title: "Store margin", text: `${STORE_MARGIN} of the recommended shelf price.` },
  { title: "Carton", text: "50 pouches of 150 g, 257 x 357 x 275 mm." },
  { title: "On the pack", text: "Barcode for the till, recipe, ingredients and allergens in English, Arabic and Russian." },
  { title: "Display", text: "Shelf stands and price cards for the till or the tea and coffee aisle." },
] as const;

const pic = (slug: string, w: number) => `${IMG}/scene/${slug}-${w}.webp`;

export function AtHomePage({ product }: ProductPageProps) {
  return (
    <main id="main" className={styles.page} style={{ "--pp-bg": "#f4f4f4" } as CSSProperties}>
      <ProductShopHero slug={product.slug} title={<>Made for cafés,<br /> now at home</>}
        scene={{ src: `${IMG}/scene/matcha-blue-960.webp`, srcSet: `${IMG}/scene/matcha-blue-480.webp 480w, ${IMG}/scene/matcha-blue-960.webp 960w`, alt: "Blue Matcha pouch next to an iced blue latte and blueberries" }}
        lead="The same café recipes in 150 g pouches and boxes of sticks. Guests pick one up with their coffee and make the drink at home in a minute." />

      <section className={local.scenes} aria-labelledby="at-home-flavours">
        <div className={local.scenesHead}>
          <h2 id="at-home-flavours" className={cx(styles.title, local.headTitle)}>13 flavours<br /> in 150 g pouches</h2>
          <p className={local.headText}>Matcha, chocolate, iced tea, karak, milkshake and cola. Each pouch goes to its own page with the price.</p>
        </div>
        <ul className={local.sceneGrid}>
          {FLAVOURS.map(([slug, name, alt], i) => (
            <li key={slug} className={cx(local.scene, i === 0 && local.sceneLead)}>
              <SiteLink href={SKU[`at-home|${name}`] ?? "/at-home"} className={local.sceneLink}>
                {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized campaign photo */}
                <img src={pic(slug, 960)} srcSet={`${pic(slug, 480)} 480w, ${pic(slug, 960)} 960w`}
                  sizes={i === 0 ? "(max-width: 1023px) 100vw, 50vw" : "(max-width: 1023px) 50vw, 25vw"}
                  width={960} height={1200} alt={alt} loading={i < 3 ? "eager" : "lazy"} decoding="async" />
                <span className={local.sceneName}>{name}<span className={local.sceneSize}>150 g</span></span>
              </SiteLink>
            </li>
          ))}
        </ul>
      </section>

      <section className={local.back} aria-labelledby="at-home-back">
        <div className={local.backPacks}>
          {(["front", "back"] as const).map((side) => (
            <figure key={side} className={local.backPack}>
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized packshot */}
              <img src={`${IMG}/back/matcha-blue-${side}-1000.webp`} width={1000} height={1000} loading="lazy" decoding="async"
                alt={side === "front" ? "Front of the Matcha Blue 150 g pouch" : "Back of the Matcha Blue 150 g pouch with ingredients, recipe and barcode"} />
              <figcaption>{side === "front" ? "Front" : "Back"}</figcaption>
            </figure>
          ))}
        </div>
        <div className={local.backCopy}>
          <h2 id="at-home-back" className={cx(styles.title, local.headTitle)}>The back of<br /> the pack</h2>
          <dl className={local.backList}>
            {BACK.map((item) => (
              <div key={item.title}>
                <dt>{item.title}</dt>
                <dd>{item.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className={local.sticks} aria-labelledby="at-home-sticks">
        <div className={local.scenesHead}>
          <h2 id="at-home-sticks" className={cx(styles.title, local.headTitle)}>One stick,<br /> one drink</h2>
          <p className={local.headText}>Boxes of 10 sticks for a supermarket shelf, a hotel room or a café till. 12 flavours, calories per stick on the front of the box. In the UAE, order a box here; outside the UAE, through your distributor.</p>
        </div>
        <ul className={local.boxRail} aria-label="Stick boxes" data-slider>
          {BOXES.map(([slug, name, flavor]) => {
            const amount = getShopUnitAmount("at-home", undefined, flavor);
            return (
            <li key={slug} className={local.box}>
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized box render */}
              <img src={`${IMG}/box/${slug}-640.webp`} width={434} height={640} alt={`${name} box of 10 sticks`} loading="lazy" decoding="async" />
              <span>{name}</span>
              {/* A box without an approved price orders on WhatsApp, with the box named. */}
              {amount !== null && SKU[`at-home|${flavor}`]
                ? <SiteLink className={local.boxOrder} href={SKU[`at-home|${flavor}`]}>{formatShopMoney(withVat(amount))}, buy</SiteLink>
                : <a className={local.boxOrder} href={`${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent(`Hello The Base, I would like to order ${name}, box of 10 sticks.`)}`}
                    target="_blank" rel="noopener noreferrer" data-location="at_home_box">Get price on WhatsApp</a>}
            </li>
            );
          })}
        </ul>
        <ul className={local.stickScenes} data-slider>
          {STICK_SCENES.map(([slug, alt]) => (
            <li key={slug}>
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized campaign photo */}
              <img src={pic(slug, 960)} srcSet={`${pic(slug, 480)} 480w, ${pic(slug, 960)} 960w`} sizes="(max-width: 1023px) 80vw, 33vw"
                width={960} height={1200} alt={alt} loading="lazy" decoding="async" />
            </li>
          ))}
        </ul>
      </section>

      {/* Hormozi, $100M Offers, and Blue Ocean Strategy: a buyer for a chain needs the shelf price,
          the margin and the carton before taste. One section answers them and takes the request. */}
      <section className={local.till} id="wholesale" aria-labelledby="at-home-till">
        <div className={local.tillInner}>
          <div className={local.tillCopy}>
            <h2 id="at-home-till" className={cx(styles.title, local.tillTitle)}>
              Stock it in
              <br /> your store
            </h2>
            <p className={local.tillLead}>For supermarkets, fuel station shops, cafés and hotels. Sold in 26 countries, made in our factory in the UAE.</p>
            <table className={local.shelf}>
              <caption>Recommended shelf price, 150 g pouch</caption>
              <tbody>{SHELF.map((row) => <tr key={row.line}><th scope="row">{row.line}</th><td>{row.price}</td></tr>)}</tbody>
            </table>
          </div>
          <div className={local.tillCards}>
            {RETAIL_FACTS.map((card) => (
              <div key={card.title} className={local.tillCard}>
                <span className={local.tillCardTitle}>{card.title}</span>
                <span className={local.tillCardText}>{card.text}</span>
              </div>
            ))}
          </div>
          <form id="form-at-home-wholesale" className={cx("t-form js-form-proccess", local.wholesale)} data-success-url={publicPath("/thank-you-form")}>
            <input type="hidden" name="tildaspec-formname" value="Contact Us" />
            <input type="hidden" name="product" value="At Home retail packs: wholesale price list" />
            <h3>Get the wholesale price list</h3>
            <div className={cx("t-form__inputsbox", local.wholesaleFields)}>
              <ContactFields company="required" />
              <label><span>Country</span><input name="country" type="text" autoComplete="country-name" required /></label>
              <label><span>Number of stores</span><input name="text" type="text" inputMode="numeric" placeholder="For example 12" /></label>
              <label className={local.wholesaleConsent}><input name="privacy-consent" type="checkbox" value="yes" required /><span>I agree to the <SiteLink href="/privacy" className="ds-link">Privacy Policy</SiteLink>.</span></label>
              <div className="js-errorbox-all t-form__errorbox-wrapper" style={{ display: "none" }} role="alert"><span className="js-rule-error js-rule-error-all" /></div>
              <button type="submit" className="ds-btn-primary">Send</button>
            </div>
            <div className="js-successbox t-form__successbox" style={{ display: "none" }} role="status">Thank you. We send the price list within one working day.</div>
          </form>
        </div>
      </section>

      <Faq items={faq} line={null} ownFlavour={false} distributor={false} />
    </main>
  );
}
